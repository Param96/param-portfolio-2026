-- A replaced picture gets a new address, so that browsers never show the old one. Its old address keeps leading somewhere.
create table media_old (
  file     text        primary key,
  media_id uuid        not null references media on delete cascade,
  at       timestamptz not null default now()
);
create index media_old_of on media_old (media_id);
create index media_newest on media (created_at desc, id);
create index media_same on media (sha256);
