-- The CMS. Words are kept as checked documents, exactly as the forms in src/lib/cms/kinds.ts allow them. Everything
-- that has to stay true between them (addresses, links, files in use) is a table with a constraint.

create table entries (
  kind           text        not null,
  key            text        not null,
  -- json, not jsonb: it keeps the order of the fields, which versions are compared by.
  published      json        check (json_typeof(published) = 'object'),
  draft          json        check (json_typeof(draft) = 'object'),
  draft_saved_at timestamptz,
  slug           text        generated always as (published ->> 'slug') stored,
  position       integer     not null default 0,
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (kind, key),
  check (published is not null or draft is not null),
  check ((draft is null) = (draft_saved_at is null))
);
create unique index entries_address on entries (kind, lower(slug)) where slug is not null;
create index entries_order on entries (kind, position);

create table revisions (
  id     bigint      generated always as identity primary key,
  kind   text        not null,
  key    text        not null,
  act    text        not null,
  entry  json        not null,
  admin  text        not null,
  at     timestamptz not null default now(),
  foreign key (kind, key) references entries on update cascade on delete cascade
);
create index revisions_of on revisions (kind, key, id desc);

-- "Read next" and the like. Something another entry points to cannot be deleted from under it.
create table entry_links (
  kind    text not null,
  key     text not null,
  field   text not null,
  to_kind text not null,
  to_key  text not null,
  primary key (kind, key, field, to_kind, to_key),
  foreign key (kind, key) references entries on update cascade on delete cascade,
  foreign key (to_kind, to_key) references entries on update cascade on delete restrict
);

create table media (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  type        text        not null,
  bytes       bigint      not null check (bytes > 0),
  width       integer     check (width > 0),
  height      integer     check (height > 0),
  sha256      text        not null check (sha256 ~ '^[0-9a-f]{64}$'),
  -- Where the files are kept in storage. The files themselves are never in the database.
  file        text        not null unique,
  original    text        unique,
  alt         text        not null default '',
  caption     text        not null default '',
  category    text        not null default 'image',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- A file in use cannot be deleted: the database itself refuses.
create table media_uses (
  media_id uuid not null references media on delete restrict,
  kind     text not null,
  key      text not null,
  standing text not null check (standing in ('published', 'draft')),
  primary key (media_id, kind, key, standing),
  foreign key (kind, key) references entries on update cascade on delete cascade
);
create index media_uses_by on media_uses (kind, key);

-- Old addresses, so that links keep working if one ever changes.
create table old_addresses (
  kind text        not null,
  slug text        not null,
  key  text        not null,
  at   timestamptz not null default now(),
  primary key (kind, slug),
  foreign key (kind, key) references entries on update cascade on delete cascade
);

-- When each kind of content moved here. Until it is listed, its files in content/ are the only source.
create table switched_kinds (
  kind text        primary key,
  at   timestamptz not null default now()
);

create table audit_log (
  id     bigint      generated always as identity primary key,
  at     timestamptz not null default now(),
  admin  text        not null,
  act    text        not null,
  kind   text,
  key    text,
  name   text
);
create function audit_is_final() returns trigger language plpgsql as $$ begin raise exception 'The audit log cannot be changed.'; end $$;
create trigger audit_is_final before update or delete on audit_log for each row execute function audit_is_final();

create table rate_limits (
  who    text        not null,
  bucket text        not null,
  start  timestamptz not null,
  count  integer     not null,
  primary key (who, bucket, start)
);
