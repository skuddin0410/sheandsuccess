/**
 * Awards and Foundation websites join the CMS: their pages, collections and globals (awards_*, foundation_*),
 * and the Inbox learns which website a form came from (submissions.site + the new form types).
 */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_submissions_site" AS ENUM('magazine', 'awards', 'foundation');
  CREATE TYPE "public"."enum_awards_packages_placement" AS ENUM('grid', 'champion');
  CREATE TYPE "public"."enum_awards_faqs_pages" AS ENUM('home', 'categories', 'faq', 'nominate', 'privacy');
  CREATE TYPE "public"."enum_awards_legal_pages_body_kind" AS ENUM('p', 'h2', 'h3', 'cookies');
  CREATE TYPE "public"."enum_awards_legal_pages_slug" AS ENUM('privacy', 'terms-of-service');
  CREATE TYPE "public"."enum_foundation_pages_sections_slots_kind" AS ENUM('text', 'link', 'image');
  CREATE TYPE "public"."enum_foundation_stories_category" AS ENUM('Founder', 'Leadership', 'Growth', 'Strategy', 'Insight', 'Interview', 'News');
  CREATE TYPE "public"."enum_awards_homepage_process_button_kind" AS ENUM('nominate', 'link', 'none');
  CREATE TYPE "public"."enum_awards_homepage_steps_items_icon" AS ENUM('person', 'arrow', 'document', 'star');
  CREATE TYPE "public"."enum_awards_contact_groups_icon" AS ENUM('mail', 'phone');
  CREATE TYPE "public"."enum_awards_settings_socials_network" AS ENUM('facebook', 'instagram', 'x', 'linkedin', 'youtube', 'tiktok');
  CREATE TYPE "public"."enum_awards_settings_nomination_status" AS ENUM('open', 'upcoming', 'closed');
  CREATE TYPE "public"."enum_awards_menus_footer_links_special" AS ENUM('deck', 'mediaKit');
  CREATE TYPE "public"."enum_foundation_chrome_sections_slots_kind" AS ENUM('text', 'link', 'image');
  ALTER TYPE "public"."enum_submissions_type" ADD VALUE 'awards-contact';
  ALTER TYPE "public"."enum_submissions_type" ADD VALUE 'awards-sponsorship';
  ALTER TYPE "public"."enum_submissions_type" ADD VALUE 'awards-newsletter';
  ALTER TYPE "public"."enum_submissions_type" ADD VALUE 'foundation-signup';
  CREATE TABLE "awards_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"anchor" varchar NOT NULL,
  	"tagline" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"home_show" boolean DEFAULT false,
  	"home_featured" boolean DEFAULT false,
  	"home_order" numeric DEFAULT 0,
  	"home_eyebrow" varchar,
  	"home_title" varchar,
  	"home_text" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_judges" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"bio" varchar NOT NULL,
  	"photo_id" integer,
  	"year" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_packages_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "awards_packages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"heading" varchar,
  	"tagline" varchar NOT NULL,
  	"price" varchar NOT NULL,
  	"placement" "enum_awards_packages_placement" DEFAULT 'grid' NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_team" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"bio" varchar NOT NULL,
  	"photo_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_faqs_pages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_awards_faqs_pages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "awards_faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"link_label" varchar,
  	"link_href" varchar,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_legal_pages_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_awards_legal_pages_body_kind" DEFAULT 'p' NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "awards_legal_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" "enum_awards_legal_pages_slug" NOT NULL,
  	"lead" varchar,
  	"faq_show" boolean DEFAULT false,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_show" boolean DEFAULT false,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "foundation_pages_sections_slots" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"kind" "enum_foundation_pages_sections_slots_kind",
  	"label" varchar,
  	"text" varchar,
  	"href" varchar,
  	"image_id" integer,
  	"alt" varchar
  );
  
  CREATE TABLE "foundation_pages_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"template" varchar
  );
  
  CREATE TABLE "foundation_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"path" varchar NOT NULL,
  	"fillout" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "foundation_stories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"author" varchar,
  	"category" "enum_foundation_stories_category",
  	"draft" boolean DEFAULT false,
  	"summary" varchar NOT NULL,
  	"image_id" integer,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "awards_homepage_moment_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "awards_homepage_powered_issues" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "awards_homepage_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tab" varchar,
  	"tagline" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"button_kind" "enum_awards_homepage_process_button_kind" DEFAULT 'link',
  	"button_label" varchar,
  	"button_href" varchar,
  	"button_new_tab" boolean,
  	"image_id" integer
  );
  
  CREATE TABLE "awards_homepage_pillars_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_homepage_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_awards_homepage_steps_items_icon" DEFAULT 'person',
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"moment_tagline" varchar,
  	"moment_heading" varchar,
  	"moment_text" varchar,
  	"moment_image_id" integer,
  	"powered_heading" varchar,
  	"origin_tagline" varchar,
  	"origin_heading" varchar,
  	"origin_text" varchar,
  	"origin_button_label" varchar,
  	"origin_button_href" varchar,
  	"origin_button_new_tab" boolean,
  	"origin_image_id" integer,
  	"impact_tagline" varchar,
  	"impact_heading" varchar,
  	"impact_text" varchar,
  	"impact_button_label" varchar,
  	"impact_button_href" varchar,
  	"impact_button_new_tab" boolean,
  	"impact_image_id" integer,
  	"pillars_tagline" varchar,
  	"pillars_heading" varchar,
  	"pillars_text" varchar,
  	"pillars_button_label" varchar,
  	"pillars_button_href" varchar,
  	"pillars_button_new_tab" boolean,
  	"timeline_tagline" varchar,
  	"timeline_heading" varchar,
  	"timeline_text" varchar,
  	"timeline_button_label" varchar,
  	"timeline_button_href" varchar,
  	"timeline_button_new_tab" boolean,
  	"categories_tagline" varchar,
  	"categories_heading" varchar,
  	"categories_text" varchar,
  	"steps_image_id" integer,
  	"cta_heading" varchar,
  	"cta_text_open" varchar,
  	"cta_text_closed" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_about_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tab" varchar,
  	"tagline" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "awards_about_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_about_numbers_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "awards_about_benefits_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_tagline" varchar,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"team_tagline" varchar,
  	"team_heading" varchar,
  	"team_text" varchar,
  	"magazine_tagline" varchar,
  	"magazine_heading" varchar,
  	"magazine_text" varchar,
  	"magazine_button_label" varchar,
  	"magazine_button_href" varchar,
  	"magazine_button_new_tab" boolean,
  	"magazine_image_id" integer,
  	"why_now_heading" varchar,
  	"why_now_text" varchar,
  	"why_now_image_id" integer,
  	"principles_tagline" varchar,
  	"principles_heading" varchar,
  	"principles_text" varchar,
  	"principles_button_label" varchar,
  	"principles_button_href" varchar,
  	"principles_button_new_tab" boolean,
  	"numbers_tagline" varchar,
  	"numbers_heading" varchar,
  	"numbers_text" varchar,
  	"benefits_image_id" integer,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_categories_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_tagline" varchar,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"intro_heading" varchar,
  	"intro_text" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_sponsorship_reasons_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_sponsorship_why_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_sponsorship" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"reasons_button_label" varchar,
  	"reasons_button_href" varchar,
  	"reasons_button_new_tab" boolean,
  	"reasons_image_id" integer,
  	"why_tagline" varchar,
  	"why_heading" varchar,
  	"why_text" varchar,
  	"why_button_label" varchar,
  	"why_button_href" varchar,
  	"why_button_new_tab" boolean,
  	"packages_tagline" varchar,
  	"packages_heading" varchar,
  	"packages_text" varchar,
  	"packages_champion_heading" varchar,
  	"inquiry_tagline" varchar,
  	"inquiry_heading" varchar,
  	"inquiry_text" varchar,
  	"inquiry_phone_line" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_deck_label" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_judging_standards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_judging" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"intro_tagline" varchar,
  	"intro_heading" varchar,
  	"intro_text" varchar,
  	"intro_button_label" varchar,
  	"intro_button_href" varchar,
  	"intro_button_new_tab" boolean,
  	"intro_image_id" integer,
  	"standards_tagline" varchar,
  	"standards_heading" varchar,
  	"standards_text" varchar,
  	"panel_tagline" varchar,
  	"panel_heading" varchar,
  	"panel_text" varchar,
  	"panel_year" varchar DEFAULT '2026',
  	"panel_join_heading" varchar,
  	"panel_join_text" varchar,
  	"panel_join_button_label" varchar,
  	"panel_join_button_href" varchar,
  	"panel_join_button_new_tab" boolean,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_contact_groups_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "awards_contact_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_awards_contact_groups_icon" DEFAULT 'mail',
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_contact_form_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "awards_contact" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"form_tagline" varchar,
  	"form_heading" varchar,
  	"form_text" varchar,
  	"form_email" varchar,
  	"form_phones" varchar,
  	"form_address" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_nominate_how_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_href" varchar,
  	"link_new_tab" boolean
  );
  
  CREATE TABLE "awards_nominate" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_image_id" integer,
  	"who_heading" varchar,
  	"who_text" varchar,
  	"who_button_label" varchar,
  	"who_button_href" varchar,
  	"who_button_new_tab" boolean,
  	"who_image_id" integer,
  	"how_image_id" integer,
  	"timeline_tagline" varchar,
  	"timeline_heading" varchar,
  	"timeline_text" varchar,
  	"timeline_button_label" varchar,
  	"timeline_button_href" varchar,
  	"timeline_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_settings_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"month" varchar,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "awards_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "enum_awards_settings_socials_network" NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "awards_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nomination_status" "enum_awards_settings_nomination_status" DEFAULT 'closed' NOT NULL,
  	"nomination_year" numeric DEFAULT 2026,
  	"nomination_form_url" varchar,
  	"status_messages_open_title" varchar,
  	"status_messages_open_text" varchar,
  	"status_messages_upcoming_title" varchar,
  	"status_messages_upcoming_text" varchar,
  	"status_messages_closed_title" varchar,
  	"status_messages_closed_text" varchar,
  	"logo_id" integer,
  	"logo_alt" varchar DEFAULT 'She & Success Business Awards',
  	"contact_email" varchar DEFAULT 'info@sheandsuccess.ca',
  	"sponsorship_deck_id" integer,
  	"media_kit_url" varchar,
  	"newsletter_text" varchar,
  	"consent_text" varchar,
  	"copyright" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "awards_menus_main" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"new_tab" boolean
  );
  
  CREATE TABLE "awards_menus_footer_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"new_tab" boolean,
  	"special" "enum_awards_menus_footer_links_special"
  );
  
  CREATE TABLE "awards_menus_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "awards_menus" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "foundation_chrome_sections_slots" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"kind" "enum_foundation_chrome_sections_slots_kind",
  	"label" varchar,
  	"text" varchar,
  	"href" varchar,
  	"image_id" integer,
  	"alt" varchar
  );
  
  CREATE TABLE "foundation_chrome_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"template" varchar
  );
  
  CREATE TABLE "foundation_chrome" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "submissions" ADD COLUMN "site" "enum_submissions_site" DEFAULT 'magazine';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_categories_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_judges_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_packages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_team_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_faqs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "awards_legal_pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "foundation_pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "foundation_stories_id" integer;
  ALTER TABLE "awards_categories" ADD CONSTRAINT "awards_categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_judges" ADD CONSTRAINT "awards_judges_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_packages_features" ADD CONSTRAINT "awards_packages_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_team" ADD CONSTRAINT "awards_team_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_faqs_pages" ADD CONSTRAINT "awards_faqs_pages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."awards_faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_legal_pages_body" ADD CONSTRAINT "awards_legal_pages_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_legal_pages" ADD CONSTRAINT "awards_legal_pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "foundation_pages_sections_slots" ADD CONSTRAINT "foundation_pages_sections_slots_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "foundation_pages_sections_slots" ADD CONSTRAINT "foundation_pages_sections_slots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."foundation_pages_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "foundation_pages_sections" ADD CONSTRAINT "foundation_pages_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."foundation_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "foundation_pages" ADD CONSTRAINT "foundation_pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "foundation_stories" ADD CONSTRAINT "foundation_stories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "foundation_stories" ADD CONSTRAINT "foundation_stories_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage_moment_stats" ADD CONSTRAINT "awards_homepage_moment_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_homepage_powered_issues" ADD CONSTRAINT "awards_homepage_powered_issues_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage_powered_issues" ADD CONSTRAINT "awards_homepage_powered_issues_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_homepage_process" ADD CONSTRAINT "awards_homepage_process_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage_process" ADD CONSTRAINT "awards_homepage_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_homepage_pillars_items" ADD CONSTRAINT "awards_homepage_pillars_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage_pillars_items" ADD CONSTRAINT "awards_homepage_pillars_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_homepage_steps_items" ADD CONSTRAINT "awards_homepage_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_moment_image_id_media_id_fk" FOREIGN KEY ("moment_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_origin_image_id_media_id_fk" FOREIGN KEY ("origin_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_impact_image_id_media_id_fk" FOREIGN KEY ("impact_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_steps_image_id_media_id_fk" FOREIGN KEY ("steps_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_homepage" ADD CONSTRAINT "awards_homepage_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about_story" ADD CONSTRAINT "awards_about_story_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about_story" ADD CONSTRAINT "awards_about_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_about_principles_items" ADD CONSTRAINT "awards_about_principles_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about_principles_items" ADD CONSTRAINT "awards_about_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_about_numbers_stats" ADD CONSTRAINT "awards_about_numbers_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_about_benefits_items" ADD CONSTRAINT "awards_about_benefits_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_about" ADD CONSTRAINT "awards_about_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about" ADD CONSTRAINT "awards_about_magazine_image_id_media_id_fk" FOREIGN KEY ("magazine_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about" ADD CONSTRAINT "awards_about_why_now_image_id_media_id_fk" FOREIGN KEY ("why_now_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about" ADD CONSTRAINT "awards_about_benefits_image_id_media_id_fk" FOREIGN KEY ("benefits_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_about" ADD CONSTRAINT "awards_about_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_categories_page" ADD CONSTRAINT "awards_categories_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_categories_page" ADD CONSTRAINT "awards_categories_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_sponsorship_reasons_items" ADD CONSTRAINT "awards_sponsorship_reasons_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_sponsorship"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_sponsorship_why_items" ADD CONSTRAINT "awards_sponsorship_why_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_sponsorship_why_items" ADD CONSTRAINT "awards_sponsorship_why_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_sponsorship"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_sponsorship" ADD CONSTRAINT "awards_sponsorship_reasons_image_id_media_id_fk" FOREIGN KEY ("reasons_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_sponsorship" ADD CONSTRAINT "awards_sponsorship_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_judging_standards_items" ADD CONSTRAINT "awards_judging_standards_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_judging_standards_items" ADD CONSTRAINT "awards_judging_standards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_judging"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_judging" ADD CONSTRAINT "awards_judging_intro_image_id_media_id_fk" FOREIGN KEY ("intro_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_judging" ADD CONSTRAINT "awards_judging_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_faq" ADD CONSTRAINT "awards_faq_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_contact_groups_lines" ADD CONSTRAINT "awards_contact_groups_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_contact_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_contact_groups" ADD CONSTRAINT "awards_contact_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_contact_form_topics" ADD CONSTRAINT "awards_contact_form_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_contact" ADD CONSTRAINT "awards_contact_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_nominate_how_items" ADD CONSTRAINT "awards_nominate_how_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_nominate"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_nominate" ADD CONSTRAINT "awards_nominate_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_nominate" ADD CONSTRAINT "awards_nominate_who_image_id_media_id_fk" FOREIGN KEY ("who_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_nominate" ADD CONSTRAINT "awards_nominate_how_image_id_media_id_fk" FOREIGN KEY ("how_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_nominate" ADD CONSTRAINT "awards_nominate_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_settings_timeline" ADD CONSTRAINT "awards_settings_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_settings_socials" ADD CONSTRAINT "awards_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_settings" ADD CONSTRAINT "awards_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_settings" ADD CONSTRAINT "awards_settings_sponsorship_deck_id_media_id_fk" FOREIGN KEY ("sponsorship_deck_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "awards_menus_main" ADD CONSTRAINT "awards_menus_main_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_menus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_menus_footer_links" ADD CONSTRAINT "awards_menus_footer_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_menus_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "awards_menus_footer" ADD CONSTRAINT "awards_menus_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."awards_menus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "foundation_chrome_sections_slots" ADD CONSTRAINT "foundation_chrome_sections_slots_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "foundation_chrome_sections_slots" ADD CONSTRAINT "foundation_chrome_sections_slots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."foundation_chrome_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "foundation_chrome_sections" ADD CONSTRAINT "foundation_chrome_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."foundation_chrome"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "awards_categories_anchor_idx" ON "awards_categories" USING btree ("anchor");
  CREATE INDEX "awards_categories_image_idx" ON "awards_categories" USING btree ("image_id");
  CREATE INDEX "awards_categories_order_idx" ON "awards_categories" USING btree ("order");
  CREATE INDEX "awards_categories_updated_at_idx" ON "awards_categories" USING btree ("updated_at");
  CREATE INDEX "awards_categories_created_at_idx" ON "awards_categories" USING btree ("created_at");
  CREATE INDEX "awards_judges_photo_idx" ON "awards_judges" USING btree ("photo_id");
  CREATE INDEX "awards_judges_year_idx" ON "awards_judges" USING btree ("year");
  CREATE INDEX "awards_judges_order_idx" ON "awards_judges" USING btree ("order");
  CREATE INDEX "awards_judges_updated_at_idx" ON "awards_judges" USING btree ("updated_at");
  CREATE INDEX "awards_judges_created_at_idx" ON "awards_judges" USING btree ("created_at");
  CREATE INDEX "awards_packages_features_order_idx" ON "awards_packages_features" USING btree ("_order");
  CREATE INDEX "awards_packages_features_parent_id_idx" ON "awards_packages_features" USING btree ("_parent_id");
  CREATE INDEX "awards_packages_order_idx" ON "awards_packages" USING btree ("order");
  CREATE INDEX "awards_packages_updated_at_idx" ON "awards_packages" USING btree ("updated_at");
  CREATE INDEX "awards_packages_created_at_idx" ON "awards_packages" USING btree ("created_at");
  CREATE INDEX "awards_team_photo_idx" ON "awards_team" USING btree ("photo_id");
  CREATE INDEX "awards_team_order_idx" ON "awards_team" USING btree ("order");
  CREATE INDEX "awards_team_updated_at_idx" ON "awards_team" USING btree ("updated_at");
  CREATE INDEX "awards_team_created_at_idx" ON "awards_team" USING btree ("created_at");
  CREATE INDEX "awards_faqs_pages_order_idx" ON "awards_faqs_pages" USING btree ("order");
  CREATE INDEX "awards_faqs_pages_parent_idx" ON "awards_faqs_pages" USING btree ("parent_id");
  CREATE INDEX "awards_faqs_order_idx" ON "awards_faqs" USING btree ("order");
  CREATE INDEX "awards_faqs_updated_at_idx" ON "awards_faqs" USING btree ("updated_at");
  CREATE INDEX "awards_faqs_created_at_idx" ON "awards_faqs" USING btree ("created_at");
  CREATE INDEX "awards_legal_pages_body_order_idx" ON "awards_legal_pages_body" USING btree ("_order");
  CREATE INDEX "awards_legal_pages_body_parent_id_idx" ON "awards_legal_pages_body" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "awards_legal_pages_slug_idx" ON "awards_legal_pages" USING btree ("slug");
  CREATE INDEX "awards_legal_pages_seo_seo_image_idx" ON "awards_legal_pages" USING btree ("seo_image_id");
  CREATE INDEX "awards_legal_pages_updated_at_idx" ON "awards_legal_pages" USING btree ("updated_at");
  CREATE INDEX "awards_legal_pages_created_at_idx" ON "awards_legal_pages" USING btree ("created_at");
  CREATE INDEX "foundation_pages_sections_slots_order_idx" ON "foundation_pages_sections_slots" USING btree ("_order");
  CREATE INDEX "foundation_pages_sections_slots_parent_id_idx" ON "foundation_pages_sections_slots" USING btree ("_parent_id");
  CREATE INDEX "foundation_pages_sections_slots_image_idx" ON "foundation_pages_sections_slots" USING btree ("image_id");
  CREATE INDEX "foundation_pages_sections_order_idx" ON "foundation_pages_sections" USING btree ("_order");
  CREATE INDEX "foundation_pages_sections_parent_id_idx" ON "foundation_pages_sections" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "foundation_pages_path_idx" ON "foundation_pages" USING btree ("path");
  CREATE INDEX "foundation_pages_seo_seo_image_idx" ON "foundation_pages" USING btree ("seo_image_id");
  CREATE INDEX "foundation_pages_updated_at_idx" ON "foundation_pages" USING btree ("updated_at");
  CREATE INDEX "foundation_pages_created_at_idx" ON "foundation_pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "foundation_stories_slug_idx" ON "foundation_stories" USING btree ("slug");
  CREATE INDEX "foundation_stories_image_idx" ON "foundation_stories" USING btree ("image_id");
  CREATE INDEX "foundation_stories_seo_seo_image_idx" ON "foundation_stories" USING btree ("seo_image_id");
  CREATE INDEX "foundation_stories_updated_at_idx" ON "foundation_stories" USING btree ("updated_at");
  CREATE INDEX "foundation_stories_created_at_idx" ON "foundation_stories" USING btree ("created_at");
  CREATE INDEX "awards_homepage_moment_stats_order_idx" ON "awards_homepage_moment_stats" USING btree ("_order");
  CREATE INDEX "awards_homepage_moment_stats_parent_id_idx" ON "awards_homepage_moment_stats" USING btree ("_parent_id");
  CREATE INDEX "awards_homepage_powered_issues_order_idx" ON "awards_homepage_powered_issues" USING btree ("_order");
  CREATE INDEX "awards_homepage_powered_issues_parent_id_idx" ON "awards_homepage_powered_issues" USING btree ("_parent_id");
  CREATE INDEX "awards_homepage_powered_issues_image_idx" ON "awards_homepage_powered_issues" USING btree ("image_id");
  CREATE INDEX "awards_homepage_process_order_idx" ON "awards_homepage_process" USING btree ("_order");
  CREATE INDEX "awards_homepage_process_parent_id_idx" ON "awards_homepage_process" USING btree ("_parent_id");
  CREATE INDEX "awards_homepage_process_image_idx" ON "awards_homepage_process" USING btree ("image_id");
  CREATE INDEX "awards_homepage_pillars_items_order_idx" ON "awards_homepage_pillars_items" USING btree ("_order");
  CREATE INDEX "awards_homepage_pillars_items_parent_id_idx" ON "awards_homepage_pillars_items" USING btree ("_parent_id");
  CREATE INDEX "awards_homepage_pillars_items_image_idx" ON "awards_homepage_pillars_items" USING btree ("image_id");
  CREATE INDEX "awards_homepage_steps_items_order_idx" ON "awards_homepage_steps_items" USING btree ("_order");
  CREATE INDEX "awards_homepage_steps_items_parent_id_idx" ON "awards_homepage_steps_items" USING btree ("_parent_id");
  CREATE INDEX "awards_homepage_hero_hero_image_idx" ON "awards_homepage" USING btree ("hero_image_id");
  CREATE INDEX "awards_homepage_moment_moment_image_idx" ON "awards_homepage" USING btree ("moment_image_id");
  CREATE INDEX "awards_homepage_origin_origin_image_idx" ON "awards_homepage" USING btree ("origin_image_id");
  CREATE INDEX "awards_homepage_impact_impact_image_idx" ON "awards_homepage" USING btree ("impact_image_id");
  CREATE INDEX "awards_homepage_steps_steps_image_idx" ON "awards_homepage" USING btree ("steps_image_id");
  CREATE INDEX "awards_homepage_seo_seo_image_idx" ON "awards_homepage" USING btree ("seo_image_id");
  CREATE INDEX "awards_about_story_order_idx" ON "awards_about_story" USING btree ("_order");
  CREATE INDEX "awards_about_story_parent_id_idx" ON "awards_about_story" USING btree ("_parent_id");
  CREATE INDEX "awards_about_story_image_idx" ON "awards_about_story" USING btree ("image_id");
  CREATE INDEX "awards_about_principles_items_order_idx" ON "awards_about_principles_items" USING btree ("_order");
  CREATE INDEX "awards_about_principles_items_parent_id_idx" ON "awards_about_principles_items" USING btree ("_parent_id");
  CREATE INDEX "awards_about_principles_items_image_idx" ON "awards_about_principles_items" USING btree ("image_id");
  CREATE INDEX "awards_about_numbers_stats_order_idx" ON "awards_about_numbers_stats" USING btree ("_order");
  CREATE INDEX "awards_about_numbers_stats_parent_id_idx" ON "awards_about_numbers_stats" USING btree ("_parent_id");
  CREATE INDEX "awards_about_benefits_items_order_idx" ON "awards_about_benefits_items" USING btree ("_order");
  CREATE INDEX "awards_about_benefits_items_parent_id_idx" ON "awards_about_benefits_items" USING btree ("_parent_id");
  CREATE INDEX "awards_about_hero_hero_image_idx" ON "awards_about" USING btree ("hero_image_id");
  CREATE INDEX "awards_about_magazine_magazine_image_idx" ON "awards_about" USING btree ("magazine_image_id");
  CREATE INDEX "awards_about_why_now_why_now_image_idx" ON "awards_about" USING btree ("why_now_image_id");
  CREATE INDEX "awards_about_benefits_benefits_image_idx" ON "awards_about" USING btree ("benefits_image_id");
  CREATE INDEX "awards_about_seo_seo_image_idx" ON "awards_about" USING btree ("seo_image_id");
  CREATE INDEX "awards_categories_page_hero_hero_image_idx" ON "awards_categories_page" USING btree ("hero_image_id");
  CREATE INDEX "awards_categories_page_seo_seo_image_idx" ON "awards_categories_page" USING btree ("seo_image_id");
  CREATE INDEX "awards_sponsorship_reasons_items_order_idx" ON "awards_sponsorship_reasons_items" USING btree ("_order");
  CREATE INDEX "awards_sponsorship_reasons_items_parent_id_idx" ON "awards_sponsorship_reasons_items" USING btree ("_parent_id");
  CREATE INDEX "awards_sponsorship_why_items_order_idx" ON "awards_sponsorship_why_items" USING btree ("_order");
  CREATE INDEX "awards_sponsorship_why_items_parent_id_idx" ON "awards_sponsorship_why_items" USING btree ("_parent_id");
  CREATE INDEX "awards_sponsorship_why_items_image_idx" ON "awards_sponsorship_why_items" USING btree ("image_id");
  CREATE INDEX "awards_sponsorship_reasons_reasons_image_idx" ON "awards_sponsorship" USING btree ("reasons_image_id");
  CREATE INDEX "awards_sponsorship_seo_seo_image_idx" ON "awards_sponsorship" USING btree ("seo_image_id");
  CREATE INDEX "awards_judging_standards_items_order_idx" ON "awards_judging_standards_items" USING btree ("_order");
  CREATE INDEX "awards_judging_standards_items_parent_id_idx" ON "awards_judging_standards_items" USING btree ("_parent_id");
  CREATE INDEX "awards_judging_standards_items_image_idx" ON "awards_judging_standards_items" USING btree ("image_id");
  CREATE INDEX "awards_judging_intro_intro_image_idx" ON "awards_judging" USING btree ("intro_image_id");
  CREATE INDEX "awards_judging_seo_seo_image_idx" ON "awards_judging" USING btree ("seo_image_id");
  CREATE INDEX "awards_faq_seo_seo_image_idx" ON "awards_faq" USING btree ("seo_image_id");
  CREATE INDEX "awards_contact_groups_lines_order_idx" ON "awards_contact_groups_lines" USING btree ("_order");
  CREATE INDEX "awards_contact_groups_lines_parent_id_idx" ON "awards_contact_groups_lines" USING btree ("_parent_id");
  CREATE INDEX "awards_contact_groups_order_idx" ON "awards_contact_groups" USING btree ("_order");
  CREATE INDEX "awards_contact_groups_parent_id_idx" ON "awards_contact_groups" USING btree ("_parent_id");
  CREATE INDEX "awards_contact_form_topics_order_idx" ON "awards_contact_form_topics" USING btree ("_order");
  CREATE INDEX "awards_contact_form_topics_parent_id_idx" ON "awards_contact_form_topics" USING btree ("_parent_id");
  CREATE INDEX "awards_contact_seo_seo_image_idx" ON "awards_contact" USING btree ("seo_image_id");
  CREATE INDEX "awards_nominate_how_items_order_idx" ON "awards_nominate_how_items" USING btree ("_order");
  CREATE INDEX "awards_nominate_how_items_parent_id_idx" ON "awards_nominate_how_items" USING btree ("_parent_id");
  CREATE INDEX "awards_nominate_hero_hero_image_idx" ON "awards_nominate" USING btree ("hero_image_id");
  CREATE INDEX "awards_nominate_who_who_image_idx" ON "awards_nominate" USING btree ("who_image_id");
  CREATE INDEX "awards_nominate_how_how_image_idx" ON "awards_nominate" USING btree ("how_image_id");
  CREATE INDEX "awards_nominate_seo_seo_image_idx" ON "awards_nominate" USING btree ("seo_image_id");
  CREATE INDEX "awards_settings_timeline_order_idx" ON "awards_settings_timeline" USING btree ("_order");
  CREATE INDEX "awards_settings_timeline_parent_id_idx" ON "awards_settings_timeline" USING btree ("_parent_id");
  CREATE INDEX "awards_settings_socials_order_idx" ON "awards_settings_socials" USING btree ("_order");
  CREATE INDEX "awards_settings_socials_parent_id_idx" ON "awards_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "awards_settings_logo_idx" ON "awards_settings" USING btree ("logo_id");
  CREATE INDEX "awards_settings_sponsorship_deck_idx" ON "awards_settings" USING btree ("sponsorship_deck_id");
  CREATE INDEX "awards_menus_main_order_idx" ON "awards_menus_main" USING btree ("_order");
  CREATE INDEX "awards_menus_main_parent_id_idx" ON "awards_menus_main" USING btree ("_parent_id");
  CREATE INDEX "awards_menus_footer_links_order_idx" ON "awards_menus_footer_links" USING btree ("_order");
  CREATE INDEX "awards_menus_footer_links_parent_id_idx" ON "awards_menus_footer_links" USING btree ("_parent_id");
  CREATE INDEX "awards_menus_footer_order_idx" ON "awards_menus_footer" USING btree ("_order");
  CREATE INDEX "awards_menus_footer_parent_id_idx" ON "awards_menus_footer" USING btree ("_parent_id");
  CREATE INDEX "foundation_chrome_sections_slots_order_idx" ON "foundation_chrome_sections_slots" USING btree ("_order");
  CREATE INDEX "foundation_chrome_sections_slots_parent_id_idx" ON "foundation_chrome_sections_slots" USING btree ("_parent_id");
  CREATE INDEX "foundation_chrome_sections_slots_image_idx" ON "foundation_chrome_sections_slots" USING btree ("image_id");
  CREATE INDEX "foundation_chrome_sections_order_idx" ON "foundation_chrome_sections" USING btree ("_order");
  CREATE INDEX "foundation_chrome_sections_parent_id_idx" ON "foundation_chrome_sections" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_categories_fk" FOREIGN KEY ("awards_categories_id") REFERENCES "public"."awards_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_judges_fk" FOREIGN KEY ("awards_judges_id") REFERENCES "public"."awards_judges"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_packages_fk" FOREIGN KEY ("awards_packages_id") REFERENCES "public"."awards_packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_team_fk" FOREIGN KEY ("awards_team_id") REFERENCES "public"."awards_team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_faqs_fk" FOREIGN KEY ("awards_faqs_id") REFERENCES "public"."awards_faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_legal_pages_fk" FOREIGN KEY ("awards_legal_pages_id") REFERENCES "public"."awards_legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_foundation_pages_fk" FOREIGN KEY ("foundation_pages_id") REFERENCES "public"."foundation_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_foundation_stories_fk" FOREIGN KEY ("foundation_stories_id") REFERENCES "public"."foundation_stories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "submissions_site_idx" ON "submissions" USING btree ("site");
  CREATE INDEX "payload_locked_documents_rels_awards_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_categories_id");
  CREATE INDEX "payload_locked_documents_rels_awards_judges_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_judges_id");
  CREATE INDEX "payload_locked_documents_rels_awards_packages_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_packages_id");
  CREATE INDEX "payload_locked_documents_rels_awards_team_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_team_id");
  CREATE INDEX "payload_locked_documents_rels_awards_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_faqs_id");
  CREATE INDEX "payload_locked_documents_rels_awards_legal_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("awards_legal_pages_id");
  CREATE INDEX "payload_locked_documents_rels_foundation_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("foundation_pages_id");
  CREATE INDEX "payload_locked_documents_rels_foundation_stories_id_idx" ON "payload_locked_documents_rels" USING btree ("foundation_stories_id");`)

  // Row Level Security (no policies) on the new tables too: only the CMS server reaches the database.
  await db.execute(sql`
  DO $$
  DECLARE t record;
  BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    END LOOP;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "awards_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_judges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_packages_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_packages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_team" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_faqs_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_legal_pages_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_legal_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_pages_sections_slots" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_pages_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_stories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage_moment_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage_powered_issues" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage_process" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage_pillars_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage_steps_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_homepage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_about_story" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_about_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_about_numbers_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_about_benefits_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_about" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_categories_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_sponsorship_reasons_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_sponsorship_why_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_sponsorship" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_judging_standards_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_judging" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_contact_groups_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_contact_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_contact_form_topics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_contact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_nominate_how_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_nominate" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_settings_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_settings_socials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_settings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_menus_main" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_menus_footer_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_menus_footer" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "awards_menus" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_chrome_sections_slots" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_chrome_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "foundation_chrome" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "awards_categories" CASCADE;
  DROP TABLE "awards_judges" CASCADE;
  DROP TABLE "awards_packages_features" CASCADE;
  DROP TABLE "awards_packages" CASCADE;
  DROP TABLE "awards_team" CASCADE;
  DROP TABLE "awards_faqs_pages" CASCADE;
  DROP TABLE "awards_faqs" CASCADE;
  DROP TABLE "awards_legal_pages_body" CASCADE;
  DROP TABLE "awards_legal_pages" CASCADE;
  DROP TABLE "foundation_pages_sections_slots" CASCADE;
  DROP TABLE "foundation_pages_sections" CASCADE;
  DROP TABLE "foundation_pages" CASCADE;
  DROP TABLE "foundation_stories" CASCADE;
  DROP TABLE "awards_homepage_moment_stats" CASCADE;
  DROP TABLE "awards_homepage_powered_issues" CASCADE;
  DROP TABLE "awards_homepage_process" CASCADE;
  DROP TABLE "awards_homepage_pillars_items" CASCADE;
  DROP TABLE "awards_homepage_steps_items" CASCADE;
  DROP TABLE "awards_homepage" CASCADE;
  DROP TABLE "awards_about_story" CASCADE;
  DROP TABLE "awards_about_principles_items" CASCADE;
  DROP TABLE "awards_about_numbers_stats" CASCADE;
  DROP TABLE "awards_about_benefits_items" CASCADE;
  DROP TABLE "awards_about" CASCADE;
  DROP TABLE "awards_categories_page" CASCADE;
  DROP TABLE "awards_sponsorship_reasons_items" CASCADE;
  DROP TABLE "awards_sponsorship_why_items" CASCADE;
  DROP TABLE "awards_sponsorship" CASCADE;
  DROP TABLE "awards_judging_standards_items" CASCADE;
  DROP TABLE "awards_judging" CASCADE;
  DROP TABLE "awards_faq" CASCADE;
  DROP TABLE "awards_contact_groups_lines" CASCADE;
  DROP TABLE "awards_contact_groups" CASCADE;
  DROP TABLE "awards_contact_form_topics" CASCADE;
  DROP TABLE "awards_contact" CASCADE;
  DROP TABLE "awards_nominate_how_items" CASCADE;
  DROP TABLE "awards_nominate" CASCADE;
  DROP TABLE "awards_settings_timeline" CASCADE;
  DROP TABLE "awards_settings_socials" CASCADE;
  DROP TABLE "awards_settings" CASCADE;
  DROP TABLE "awards_menus_main" CASCADE;
  DROP TABLE "awards_menus_footer_links" CASCADE;
  DROP TABLE "awards_menus_footer" CASCADE;
  DROP TABLE "awards_menus" CASCADE;
  DROP TABLE "foundation_chrome_sections_slots" CASCADE;
  DROP TABLE "foundation_chrome_sections" CASCADE;
  DROP TABLE "foundation_chrome" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_categories_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_judges_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_packages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_team_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_faqs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_awards_legal_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_foundation_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_foundation_stories_fk";
  
  ALTER TABLE "submissions" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "public"."enum_submissions_type";
  CREATE TYPE "public"."enum_submissions_type" AS ENUM('newsletter', 'contact');
  ALTER TABLE "submissions" ALTER COLUMN "type" SET DATA TYPE "public"."enum_submissions_type" USING "type"::"public"."enum_submissions_type";
  DROP INDEX "submissions_site_idx";
  DROP INDEX "payload_locked_documents_rels_awards_categories_id_idx";
  DROP INDEX "payload_locked_documents_rels_awards_judges_id_idx";
  DROP INDEX "payload_locked_documents_rels_awards_packages_id_idx";
  DROP INDEX "payload_locked_documents_rels_awards_team_id_idx";
  DROP INDEX "payload_locked_documents_rels_awards_faqs_id_idx";
  DROP INDEX "payload_locked_documents_rels_awards_legal_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_foundation_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_foundation_stories_id_idx";
  ALTER TABLE "submissions" DROP COLUMN "site";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_categories_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_judges_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_packages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_team_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_faqs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "awards_legal_pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "foundation_pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "foundation_stories_id";
  DROP TYPE "public"."enum_submissions_site";
  DROP TYPE "public"."enum_awards_packages_placement";
  DROP TYPE "public"."enum_awards_faqs_pages";
  DROP TYPE "public"."enum_awards_legal_pages_body_kind";
  DROP TYPE "public"."enum_awards_legal_pages_slug";
  DROP TYPE "public"."enum_foundation_pages_sections_slots_kind";
  DROP TYPE "public"."enum_foundation_stories_category";
  DROP TYPE "public"."enum_awards_homepage_process_button_kind";
  DROP TYPE "public"."enum_awards_homepage_steps_items_icon";
  DROP TYPE "public"."enum_awards_contact_groups_icon";
  DROP TYPE "public"."enum_awards_settings_socials_network";
  DROP TYPE "public"."enum_awards_settings_nomination_status";
  DROP TYPE "public"."enum_awards_menus_footer_links_special";
  DROP TYPE "public"."enum_foundation_chrome_sections_slots_kind";`)
}
