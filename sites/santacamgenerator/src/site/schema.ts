import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const photos = sqliteTable(
  'santa_photos',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    key: text('object_key').notNull(),
    expiresAt: integer('expires_at').notNull(),
    purgeAt: integer('purge_at').notNull(),
    ready: integer('ready', { mode: 'boolean' }).notNull().default(false),
    retired: integer('retired', { mode: 'boolean' }).notNull().default(false),
  },
  (row) => [index('santa_photos_purge_idx').on(row.purgeAt)],
);

export const submissions = sqliteTable(
  'santa_submissions',
  {
    jobId: text('job_id').primaryKey(),
    userId: text('user_id').notNull(),
    photoId: text('photo_id').notNull().unique(),
    fingerprint: text('fingerprint').notNull(),
    scene: text('scene').notNull(),
    tier: text('tier').notNull(),
    version: integer('version').notNull(),
    seconds: integer('seconds').notNull(),
    vendorToken: text('vendor_token').notNull().unique(),
    vendorExpiresAt: integer('vendor_expires_at').notNull(),
    dispatchedAt: integer('dispatched_at'),
    deletedAt: integer('deleted_at'),
    purgeAt: integer('purge_at'),
    purgedAt: integer('purged_at'),
  },
  (row) => [
    index('santa_submissions_dispatch_idx').on(row.dispatchedAt),
    index('santa_submissions_purge_idx').on(row.purgeAt),
  ],
);
