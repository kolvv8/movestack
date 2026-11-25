ALTER TABLE "room_members" ADD COLUMN "ready" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "room_members" ADD COLUMN "in_round" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "room_members" ADD COLUMN "stars" smallint;--> statement-breakpoint
ALTER TABLE "room_members" ADD COLUMN "grades" text;