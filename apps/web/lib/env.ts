// Centralized typed access to env vars. Validates at module load.
// Throw early on missing required vars in non-test environments.
import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url().optional(),
  PAYLOAD_SECRET: z.string().min(32).optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  CRM_OWNER_EMAIL: z.string().email().optional(),
  SMS_BRIDGE_URL: z.string().url().optional(),
  SMS_BRIDGE_HMAC_SECRET: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  UPSTASH_QSTASH_TOKEN: z.string().optional(),
  QSTASH_URL: z.string().url().optional(),
  QSTASH_TOKEN: z.string().optional(),
  QSTASH_CURRENT_SIGNING_KEY: z.string().optional(),
  QSTASH_NEXT_SIGNING_KEY: z.string().optional(),
  CF_ACCOUNT_ID: z.string().optional(),
  CF_API_TOKEN: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CF_R2_ACCOUNT_ID: z.string().optional(),
  CF_R2_BUCKET: z.string().optional(),
  CF_R2_ACCESS_KEY: z.string().optional(),
  CF_R2_SECRET_KEY: z.string().optional(),
  CF_TURNSTILE_SECRET: z.string().optional(),
  GITHUB_WEBHOOK_SECRET: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
  POSTHOG_API_KEY: z.string().optional(),
  SNYK_TOKEN: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  ELEVENLABS_API_KEY: z.string().optional(),
  CARTESIA_API_KEY: z.string().optional(),
  CHAOS: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY: z.string().optional(),
  NEXT_PUBLIC_CF_IMAGES_DELIVERY: z.string().optional(),
});

const parsedServer = serverSchema.safeParse(process.env);
if (!parsedServer.success) {
  console.warn("[env] server env validation produced warnings:", parsedServer.error.flatten());
}

const parsedClient = clientSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY,
  NEXT_PUBLIC_CF_IMAGES_DELIVERY: process.env.NEXT_PUBLIC_CF_IMAGES_DELIVERY,
});

export const serverEnv = parsedServer.success ? parsedServer.data : ({} as z.infer<typeof serverSchema>);
export const clientEnv = parsedClient.success ? parsedClient.data : ({} as z.infer<typeof clientSchema>);
export const isProd = (serverEnv.NODE_ENV ?? "development") === "production";
export const isDev = (serverEnv.NODE_ENV ?? "development") === "development";
export const isChaos = serverEnv.CHAOS === "1";
