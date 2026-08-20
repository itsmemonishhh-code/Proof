-- Row-Level Security policies for Proof.
--
-- Defense-in-depth beneath the application-layer authorization in
-- lib/auth/session.ts. The app's primary Prisma connection uses a
-- privileged Postgres role (via DATABASE_URL/DIRECT_URL) that bypasses RLS,
-- same as any ORM talking directly to Postgres — these policies exist to
-- contain the blast radius if a secret ever leaks or a future code path
-- queries Postgres through Supabase's PostgREST/anon or authenticated
-- roles instead of the server-only Prisma client.
--
-- auth.uid() is wrapped in a scalar subquery ((select auth.uid())) per
-- Supabase's RLS performance guidance — otherwise Postgres re-evaluates it
-- once per row instead of once per query.
--
-- Run after `prisma migrate deploy`:
--   psql "$DIRECT_URL" -f prisma/rls.sql
--
-- This file is applied and kept in sync with the live database via the
-- Supabase MCP integration; it's checked in as the source of truth for a
-- fresh environment or manual re-application.

alter table "users" enable row level security;
alter table "workspaces" enable row level security;
alter table "workspace_members" enable row level security;
alter table "campaigns" enable row level security;
alter table "testimonials" enable row level security;
alter table "insights" enable row level security;
alter table "widgets" enable row level security;
alter table "subscriptions" enable row level security;
-- rate_limit_hits: RLS enabled with intentionally NO policies — only the
-- server-only Prisma connection should ever touch this table, so denying
-- all access from the anon/authenticated Postgres roles is the desired
-- state, not an oversight.
alter table "rate_limit_hits" enable row level security;

-- users: a user may read/update only their own row.
drop policy if exists "users_select_own" on "users";
create policy "users_select_own" on "users"
  for select using (id = (select auth.uid())::text);

drop policy if exists "users_update_own" on "users";
create policy "users_update_own" on "users"
  for update using (id = (select auth.uid())::text);

-- workspace_members: a user may only see their own membership rows.
drop policy if exists "workspace_members_select_own" on "workspace_members";
create policy "workspace_members_select_own" on "workspace_members"
  for select using ("userId" = (select auth.uid())::text);

-- workspaces: only members may read/write their workspace.
drop policy if exists "workspaces_member_access" on "workspaces";
create policy "workspaces_member_access" on "workspaces"
  for all using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "workspaces"."id" and wm."userId" = (select auth.uid())::text
    )
  );

-- campaigns: only members of the owning workspace may read/write.
drop policy if exists "campaigns_member_access" on "campaigns";
create policy "campaigns_member_access" on "campaigns"
  for all using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "campaigns"."workspaceId" and wm."userId" = (select auth.uid())::text
    )
  );

-- testimonials: only members of the owning workspace may read/write.
drop policy if exists "testimonials_member_access" on "testimonials";
create policy "testimonials_member_access" on "testimonials"
  for all using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "testimonials"."workspaceId" and wm."userId" = (select auth.uid())::text
    )
  );

-- insights: only members of the owning workspace may read/write.
drop policy if exists "insights_member_access" on "insights";
create policy "insights_member_access" on "insights"
  for all using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "insights"."workspaceId" and wm."userId" = (select auth.uid())::text
    )
  );

-- widgets: only members of the owning workspace may read/write.
drop policy if exists "widgets_member_access" on "widgets";
create policy "widgets_member_access" on "widgets"
  for all using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "widgets"."workspaceId" and wm."userId" = (select auth.uid())::text
    )
  );

-- subscriptions: only members of the owning workspace may read; billing
-- writes go through the service-role key from Stripe webhooks only.
drop policy if exists "subscriptions_member_select" on "subscriptions";
create policy "subscriptions_member_select" on "subscriptions"
  for select using (
    exists (
      select 1 from "workspace_members" wm
      where wm."workspaceId" = "subscriptions"."workspaceId" and wm."userId" = (select auth.uid())::text
    )
  );
