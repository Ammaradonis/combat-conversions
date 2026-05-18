import { Activities } from "./activities";
import { AuditLog } from "./auditLog";
import { AuditRequests } from "./auditRequests";
import { AvailabilityOverrides, AvailabilityRules } from "./availability";
import { Bookings } from "./bookings";
import { ChatMessages } from "./chatMessages";
import {
  AnalyticsEvents,
  ConversionIntelligenceCollections,
  ProjectEmbeddings,
} from "./conversionIntelligence";
import { Deals } from "./deals";
import { EmailTemplates } from "./emailTemplates";
import { EventTypes } from "./eventTypes";
import { JournalPosts } from "./journalPosts";
import { Leads } from "./leads";
import { Media } from "./media";
import { Notes } from "./notes";
import { OfferKits } from "./offerKits";
import { Pages } from "./pages";
import { PipelineStages, Pipelines } from "./pipelines";
import { Cities, ProgrammaticPages } from "./programmaticPages";
import { Projects } from "./projects";
import { Providers } from "./providers";
import {
  NextBestActionFeedback,
  SequenceEdges,
  SequenceNodes,
  SequenceRuns,
  Sequences,
  SequenceStepLogs,
} from "./sequences";
import { Tasks } from "./tasks";
import { Tech } from "./tech";
import { Testimonials } from "./testimonials";
import { EmailMessages, EmailThreads, SmsMessages, SmsThreads } from "./threads";
import { Users } from "./users";

import type { CollectionConfig } from "payload";

export const collections: CollectionConfig[] = [
  Users,
  Media,
  Testimonials,
  Tech,
  Projects,
  Pages,
  JournalPosts,
  Providers,
  EventTypes,
  AvailabilityRules,
  AvailabilityOverrides,
  Bookings,
  Leads,
  Pipelines,
  PipelineStages,
  Deals,
  Activities,
  Tasks,
  Notes,
  EmailTemplates,
  EmailThreads,
  EmailMessages,
  SmsThreads,
  SmsMessages,
  Sequences,
  SequenceNodes,
  SequenceEdges,
  SequenceRuns,
  SequenceStepLogs,
  NextBestActionFeedback,
  AuditRequests,
  ChatMessages,
  AnalyticsEvents,
  ProjectEmbeddings,
  Cities,
  ProgrammaticPages,
  OfferKits,
  AuditLog,
  ...ConversionIntelligenceCollections,
];
