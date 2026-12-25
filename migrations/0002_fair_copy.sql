CREATE TABLE `coach_hours` (
	`id` text PRIMARY KEY NOT NULL,
	`weekly` text NOT NULL,
	`days_off` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `manuscripts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`course_id` text,
	`body` text NOT NULL,
	`concern` text NOT NULL,
	`question` text DEFAULT '' NOT NULL,
	`starts_at` integer NOT NULL,
	`minutes` integer NOT NULL,
	`status` text DEFAULT 'sent' NOT NULL,
	`marks` text DEFAULT '[]' NOT NULL,
	`letter` text DEFAULT '' NOT NULL,
	`returned_at` integer,
	`delete_on` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `app_auth__user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "manuscripts_minutes_check" CHECK("manuscripts"."minutes" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `manuscripts_slot_uq` ON `manuscripts` (`starts_at`) WHERE "manuscripts"."status" <> 'canceled';--> statement-breakpoint
CREATE INDEX `manuscripts_user_idx` ON `manuscripts` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `manuscripts_desk_idx` ON `manuscripts` (`status`,`starts_at`);--> statement-breakpoint
CREATE INDEX `manuscripts_delete_idx` ON `manuscripts` (`delete_on`);--> statement-breakpoint
CREATE TABLE `proofs` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`kind` text DEFAULT '' NOT NULL,
	`body` text NOT NULL,
	`marks` text DEFAULT '[]' NOT NULL,
	`place` text DEFAULT 'sample' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE INDEX `proofs_list_idx` ON `proofs` (`deleted_at`,`place`,`position`);--> statement-breakpoint
ALTER TABLE `courses` ADD `sessions` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `courses` ADD `session_minutes` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `banners` ADD `mobile_image` text;