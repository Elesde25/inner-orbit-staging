import { sqliteTable, text, integer, primaryKey, uniqueIndex, index, check } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
export const accounts = sqliteTable('accounts', {id:text('id').primaryKey(),email:text('email').notNull().unique(),hash:text('hash').notNull(),salt:text('salt').notNull(),created:integer('created').notNull()});
export const sessions = sqliteTable('sessions', {token:text('token').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id),expires:integer('expires').notNull()});
export const journal = sqliteTable('journal', {id:text('id').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id),question:text('question').notNull(),answer:text('answer').notNull(),context:text('context').notNull(),created:integer('created').notNull()});
export const attempts = sqliteTable('attempts',{key:text('key').primaryKey(),count:integer('count').notNull(),expires:integer('expires').notNull()});
export const alchemyJourneys = sqliteTable('alchemy_journeys', {id:text('id').primaryKey(),owner:text('owner').notNull(),data:text('data').notNull(),updated:integer('updated').notNull()});

export const libraryAccounts = sqliteTable('library_accounts',{userId:text('user_id').primaryKey().references(()=>accounts.id),revision:integer('revision').notNull().default(0),snapshot:text('snapshot').notNull(),updated:integer('updated').notNull()});
export const accountData = sqliteTable('account_data',{userId:text('user_id').primaryKey().references(()=>accounts.id),revision:integer('revision').notNull().default(0),snapshot:text('snapshot').notNull(),updated:integer('updated').notNull()});
export const publicProfiles = sqliteTable('public_profiles',{userId:text('user_id').primaryKey().references(()=>accounts.id),slug:text('slug').notNull().unique(),displayName:text('display_name').notNull().default(''),avatarForm:text('avatar_form'),shareName:integer('share_name').notNull().default(0),shareAvatar:integer('share_avatar').notNull().default(0),published:integer('published').notNull().default(0),discoverable:integer('discoverable').notNull().default(0),galaxyTheme:text('galaxy_theme'),updated:integer('updated').notNull()},table=>[index('public_profiles_discovery_idx').on(table.discoverable,table.published,table.shareName,table.displayName)]);
export const profileReports = sqliteTable('profile_reports',{id:text('id').primaryKey(),reporterId:text('reporter_id').references(()=>accounts.id,{onDelete:'set null'}),targetSlug:text('target_slug').notNull(),reason:text('reason').notNull(),created:integer('created').notNull(),status:text('status').notNull().default('open'),reviewerId:text('reviewer_id').references(()=>accounts.id,{onDelete:'set null'}),reviewedAt:integer('reviewed_at'),resolution:text('resolution')});
export const profileBlocks = sqliteTable('profile_blocks',{blockerId:text('blocker_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),blockedId:text('blocked_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),created:integer('created').notNull()},table=>[primaryKey({columns:[table.blockerId,table.blockedId]})]);
export const profileAppeals = sqliteTable('profile_appeals',{id:text('id').primaryKey(),targetUserId:text('target_user_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),reportId:text('report_id').notNull().references(()=>profileReports.id,{onDelete:'cascade'}),statement:text('statement').notNull(),status:text('status').notNull().default('open'),reviewerId:text('reviewer_id').references(()=>accounts.id,{onDelete:'set null'}),reviewedAt:integer('reviewed_at'),decisionNote:text('decision_note'),created:integer('created').notNull()},table=>[uniqueIndex('profile_appeals_report_unique').on(table.reportId)]);
export const profileConnections = sqliteTable('profile_connections',{id:text('id').primaryKey(),pairKey:text('pair_key').notNull(),requesterId:text('requester_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),recipientId:text('recipient_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),status:text('status').notNull(),requesterChartConsent:integer('requester_chart_consent').notNull().default(0),recipientChartConsent:integer('recipient_chart_consent').notNull().default(0),requesterMilestoneConsent:integer('requester_milestone_consent').notNull().default(0),recipientMilestoneConsent:integer('recipient_milestone_consent').notNull().default(0),created:integer('created').notNull(),updated:integer('updated').notNull()},table=>[uniqueIndex('profile_connections_active_pair_unique').on(table.pairKey).where(sql`status IN ('pending','accepted')`)]);
export const profileConnectionCharts = sqliteTable('profile_connection_charts',{connectionId:text('connection_id').notNull().references(()=>profileConnections.id,{onDelete:'cascade'}),userId:text('user_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),placements:text('placements').notNull(),updated:integer('updated').notNull()},table=>[primaryKey({columns:[table.connectionId,table.userId]})]);
export const profileConnectionMilestones = sqliteTable('profile_connection_milestones',{id:text('id').primaryKey(),connectionId:text('connection_id').notNull().references(()=>profileConnections.id,{onDelete:'cascade'}),creatorUserId:text('creator_user_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),kind:text('kind').notNull(),created:integer('created').notNull()},table=>[index('profile_connection_milestones_connection_created_idx').on(table.connectionId,table.created)]);
export const commerceEntitlements = sqliteTable('commerce_entitlements',{id:text('id').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),entitlementKey:text('entitlement_key').notNull(),source:text('source').notNull(),sourceReference:text('source_reference').notNull(),status:text('status').notNull().default('active'),grantedAt:integer('granted_at').notNull(),expiresAt:integer('expires_at'),revokedAt:integer('revoked_at')},table=>[uniqueIndex('commerce_entitlements_source_reference_unique').on(table.source,table.sourceReference,table.entitlementKey),index('commerce_entitlements_user_status_expiry_idx').on(table.userId,table.status,table.expiresAt),check('commerce_entitlements_source_check',sql`${table.source} IN ('purchase','reward','sponsor')`),check('commerce_entitlements_status_check',sql`${table.status} IN ('active','revoked')`),check('commerce_entitlements_lifecycle_check',sql`(${table.status} = 'active' AND ${table.revokedAt} IS NULL) OR (${table.status} = 'revoked' AND ${table.revokedAt} IS NOT NULL)`),check('commerce_entitlements_expiry_check',sql`${table.expiresAt} IS NULL OR ${table.expiresAt} > ${table.grantedAt}`)]);
export const stardustTransactions = sqliteTable('stardust_transactions',{id:text('id').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),eventType:text('event_type').notNull(),sourceReference:text('source_reference').notNull(),amount:integer('amount').notNull(),createdAt:integer('created_at').notNull()},table=>[uniqueIndex('stardust_event_source_unique').on(table.eventType,table.sourceReference),index('stardust_user_created_idx').on(table.userId,table.createdAt),check('stardust_event_type_check',sql`${table.eventType} IN ('earn','redeem')`),check('stardust_amount_direction_check',sql`(${table.eventType} = 'earn' AND ${table.amount} > 0) OR (${table.eventType} = 'redeem' AND ${table.amount} < 0)`),check('stardust_reference_length_check',sql`length(${table.sourceReference}) BETWEEN 1 AND 200`),check('stardust_created_at_check',sql`${table.createdAt} >= 0`)]);

export const guideProviders = sqliteTable('guide_providers',{
  id:text('id').primaryKey(),
  accountId:text('account_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),
  displayName:text('display_name').notNull(),
  bio:text('bio').notNull().default(''),
  credentialDisclosure:text('credential_disclosure').notNull().default(''),
  verificationReference:text('verification_reference'),
  termsVersion:text('terms_version'),
  termsAcceptedAt:integer('terms_accepted_at'),
  status:text('status').notNull().default('draft'),
  reviewerId:text('reviewer_id'),
  reviewedAt:integer('reviewed_at'),
  reviewNote:text('review_note'),
  createdAt:integer('created_at').notNull(),
  updatedAt:integer('updated_at').notNull(),
},table=>[
  uniqueIndex('guide_providers_account_unique').on(table.accountId),
  index('guide_providers_review_queue_idx').on(table.status,table.updatedAt),
  check('guide_providers_status_check',sql`${table.status} IN ('draft','submitted','approved','rejected','suspended')`),
  check('guide_providers_review_check',sql`${table.status} NOT IN ('approved','rejected','suspended') OR (${table.reviewerId} IS NOT NULL AND ${table.reviewedAt} IS NOT NULL)`),
  check('guide_providers_time_check',sql`${table.createdAt} >= 0 AND ${table.updatedAt} >= ${table.createdAt}`),
]);

export const guideOfferings = sqliteTable('guide_offerings',{
  id:text('id').primaryKey(),
  providerId:text('provider_id').notNull().references(()=>guideProviders.id,{onDelete:'cascade'}),
  title:text('title').notNull(),
  description:text('description').notNull().default(''),
  category:text('category').notNull(),
  durationMinutes:integer('duration_minutes').notNull(),
  status:text('status').notNull().default('draft'),
  reviewerId:text('reviewer_id'),
  reviewedAt:integer('reviewed_at'),
  reviewNote:text('review_note'),
  createdAt:integer('created_at').notNull(),
  updatedAt:integer('updated_at').notNull(),
},table=>[
  index('guide_offerings_provider_status_idx').on(table.providerId,table.status),
  check('guide_offerings_status_check',sql`${table.status} IN ('draft','submitted','approved','rejected','paused')`),
  check('guide_offerings_review_check',sql`${table.status} NOT IN ('approved','rejected') OR (${table.reviewerId} IS NOT NULL AND ${table.reviewedAt} IS NOT NULL)`),
  check('guide_offerings_duration_check',sql`${table.durationMinutes} BETWEEN 15 AND 240`),
  check('guide_offerings_time_check',sql`${table.createdAt} >= 0 AND ${table.updatedAt} >= ${table.createdAt}`),
]);

export const guideAvailabilitySlots = sqliteTable('guide_availability_slots',{
  id:text('id').primaryKey(),
  providerId:text('provider_id').notNull().references(()=>guideProviders.id,{onDelete:'cascade'}),
  offeringId:text('offering_id').notNull().references(()=>guideOfferings.id,{onDelete:'cascade'}),
  startsAt:integer('starts_at').notNull(),
  endsAt:integer('ends_at').notNull(),
  timeZone:text('time_zone').notNull(),
  status:text('status').notNull().default('open'),
  createdAt:integer('created_at').notNull(),
  updatedAt:integer('updated_at').notNull(),
},table=>[
  index('guide_slots_provider_time_idx').on(table.providerId,table.startsAt),
  index('guide_slots_offering_status_time_idx').on(table.offeringId,table.status,table.startsAt),
  check('guide_slots_status_check',sql`${table.status} IN ('open','closed')`),
  check('guide_slots_interval_check',sql`${table.startsAt} >= 0 AND ${table.endsAt} > ${table.startsAt}`),
  check('guide_slots_timezone_check',sql`length(trim(${table.timeZone})) BETWEEN 1 AND 64`),
  check('guide_slots_time_check',sql`${table.createdAt} >= 0 AND ${table.updatedAt} >= ${table.createdAt}`),
]);

export const guideReservations = sqliteTable('guide_reservations',{
  id:text('id').primaryKey(),
  slotId:text('slot_id').notNull().references(()=>guideAvailabilitySlots.id,{onDelete:'cascade'}),
  customerId:text('customer_id').notNull().references(()=>accounts.id,{onDelete:'cascade'}),
  status:text('status').notNull().default('held'),
  customerTermsVersion:text('customer_terms_version').notNull(),
  termsAcceptedAt:integer('terms_accepted_at').notNull(),
  expiresAt:integer('expires_at').notNull(),
  paymentProvider:text('payment_provider'),
  paymentReference:text('payment_reference'),
  confirmedAt:integer('confirmed_at'),
  createdAt:integer('created_at').notNull(),
  updatedAt:integer('updated_at').notNull(),
},table=>[
  uniqueIndex('guide_reservations_active_slot_unique').on(table.slotId).where(sql`status IN ('held','confirmed','completed')`),
  uniqueIndex('guide_reservations_payment_unique').on(table.paymentProvider,table.paymentReference),
  index('guide_reservations_customer_idx').on(table.customerId,table.createdAt),
  index('guide_reservations_expiry_idx').on(table.status,table.expiresAt),
  check('guide_reservations_status_check',sql`${table.status} IN ('held','confirmed','completed','released','expired','canceled')`),
  check('guide_reservations_terms_check',sql`length(trim(${table.customerTermsVersion})) BETWEEN 1 AND 80 AND ${table.termsAcceptedAt} >= 0`),
  check('guide_reservations_expiry_check',sql`${table.expiresAt} > ${table.createdAt}`),
  check('guide_reservations_payment_check',sql`${table.status} NOT IN ('confirmed','completed') OR (${table.paymentProvider} IS NOT NULL AND ${table.paymentReference} IS NOT NULL AND ${table.confirmedAt} IS NOT NULL)`),
  check('guide_reservations_payment_ref_check',sql`(${table.paymentProvider} IS NULL AND ${table.paymentReference} IS NULL) OR (${table.paymentProvider} IS NOT NULL AND ${table.paymentReference} IS NOT NULL AND length(${table.paymentProvider}) BETWEEN 1 AND 40 AND length(${table.paymentReference}) BETWEEN 1 AND 200)`),
  check('guide_reservations_confirmed_time_check',sql`${table.confirmedAt} IS NULL OR ${table.confirmedAt} >= ${table.createdAt}`),
  check('guide_reservations_hold_check',sql`${table.status} <> 'held' OR (${table.paymentProvider} IS NULL AND ${table.paymentReference} IS NULL AND ${table.confirmedAt} IS NULL)`),
  check('guide_reservations_time_check',sql`${table.createdAt} >= 0 AND ${table.updatedAt} >= ${table.createdAt}`),
]);
