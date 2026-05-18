-- Phase 8 migrations: RAG embedding tables, push subscriptions, audit log.
-- See PLAN.md §8.1, §8.7, §8.8, §9.5, §9.10.

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Add locale to project_embeddings (it was created in Phase 2).
ALTER TABLE project_embeddings
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

-- 2. journal_embeddings — chunked Lexical journal post bodies.
CREATE TABLE IF NOT EXISTS journal_embeddings (
  id bigserial PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES journal_posts(id) ON DELETE CASCADE,
  chunk text NOT NULL,
  embedding vector(1536) NOT NULL,
  locale text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_journal_embeddings_post ON journal_embeddings(post_id);

-- 3. page_embeddings — chunked Payload pages (niche service / locations / about / process).
CREATE TABLE IF NOT EXISTS page_embeddings (
  id bigserial PRIMARY KEY,
  page_id uuid NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  chunk text NOT NULL,
  embedding vector(1536) NOT NULL,
  locale text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_page_embeddings_page ON page_embeddings(page_id);

-- 4. programmatic_page_embeddings — keyed by slug because programmatic pages
-- live in their own collection and may not always have a UUID at embed time.
CREATE TABLE IF NOT EXISTS programmatic_page_embeddings (
  id bigserial PRIMARY KEY,
  page_slug text NOT NULL,
  chunk text NOT NULL,
  embedding vector(1536) NOT NULL,
  locale text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_programmatic_page_embeddings_slug
  ON programmatic_page_embeddings(page_slug);

-- 5. HNSW indexes for cosine-distance search. Built CONCURRENTLY-friendly:
-- the migration runner uses transactions so we wrap CONCURRENTLY in a guard.
-- For dev/test runs we accept the non-concurrent variant.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema() AND indexname = 'project_embeddings_embedding_hnsw'
  ) THEN
    EXECUTE 'CREATE INDEX project_embeddings_embedding_hnsw ON project_embeddings USING hnsw (embedding vector_cosine_ops)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema() AND indexname = 'journal_embeddings_embedding_hnsw'
  ) THEN
    EXECUTE 'CREATE INDEX journal_embeddings_embedding_hnsw ON journal_embeddings USING hnsw (embedding vector_cosine_ops)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema() AND indexname = 'page_embeddings_embedding_hnsw'
  ) THEN
    EXECUTE 'CREATE INDEX page_embeddings_embedding_hnsw ON page_embeddings USING hnsw (embedding vector_cosine_ops)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema() AND indexname = 'programmatic_page_embeddings_embedding_hnsw'
  ) THEN
    EXECUTE 'CREATE INDEX programmatic_page_embeddings_embedding_hnsw ON programmatic_page_embeddings USING hnsw (embedding vector_cosine_ops)';
  END IF;
END $$;

-- 6. push_subscriptions — Web Push (PLAN.md §9.10 E-22). Phase 8 ships the
-- table now so the chat cross-device handoff can hook into it later.
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE SET NULL,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS push_subscriptions_endpoint_unique
  ON push_subscriptions(endpoint);

-- 7. ai_call_log — token & cost observability for §8.6.
CREATE TABLE IF NOT EXISTS ai_call_log (
  id bigserial PRIMARY KEY,
  feature text NOT NULL,
  model text NOT NULL,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  cost_cents integer NOT NULL DEFAULT 0,
  latency_ms integer,
  status text NOT NULL DEFAULT 'ok',
  conversation_id text,
  audit_request_id uuid REFERENCES audit_requests(id) ON DELETE SET NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ai_call_log_feature
  ON ai_call_log(feature, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_call_log_conversation
  ON ai_call_log(conversation_id, created_at DESC);

-- 8. chat_conversations — links many chat_messages rows to an identifier
-- (anonymous → email → leadId), so cross-device handoff (E-17) can merge.
CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id text NOT NULL UNIQUE,
  identifier_type text NOT NULL DEFAULT 'anonymous',
  email_hash text,
  lead_id uuid REFERENCES leads(id) ON DELETE SET NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb
);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_lead
  ON chat_conversations(lead_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_email_hash
  ON chat_conversations(email_hash, last_message_at DESC);

-- 9. chat_handoff_tokens — magic-link cross-device merge tokens (E-17).
CREATE TABLE IF NOT EXISTS chat_handoff_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id text NOT NULL,
  email_hash text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chat_handoff_conversation
  ON chat_handoff_tokens(conversation_id, created_at DESC);
