CREATE TABLE `catches` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tune_id` text,
	`move_id` text NOT NULL,
	`rule_id` text NOT NULL,
	`key_tonic` text NOT NULL,
	`level` integer NOT NULL,
	`bar` integer NOT NULL,
	`beat` real NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tune_id`) REFERENCES `tunes`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `catches_concept_idx` ON `catches` (`rule_id`,`key_tonic`);