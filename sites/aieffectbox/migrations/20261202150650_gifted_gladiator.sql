CREATE TABLE `gemello_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`object_key` text NOT NULL,
	`expires_at` integer NOT NULL,
	`purge_at` integer NOT NULL,
	`ready` integer DEFAULT false NOT NULL,
	`retired` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `gemello_photos_purge_idx` ON `gemello_photos` (`purge_at`);--> statement-breakpoint
CREATE TABLE `gemello_submissions` (
	`job_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`photo_id` text NOT NULL,
	`fingerprint` text NOT NULL,
	`slug` text NOT NULL,
	`tier` text NOT NULL,
	`version` integer NOT NULL,
	`seconds` integer NOT NULL,
	`vendor_token` text NOT NULL,
	`vendor_expires_at` integer NOT NULL,
	`dispatched_at` integer,
	`deleted_at` integer,
	`purge_at` integer,
	`purged_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gemello_submissions_photo_id_unique` ON `gemello_submissions` (`photo_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gemello_submissions_vendor_token_unique` ON `gemello_submissions` (`vendor_token`);--> statement-breakpoint
CREATE INDEX `gemello_submissions_dispatch_idx` ON `gemello_submissions` (`dispatched_at`);--> statement-breakpoint
CREATE INDEX `gemello_submissions_purge_idx` ON `gemello_submissions` (`purge_at`);