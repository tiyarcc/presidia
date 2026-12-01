create table if not exists residents (
  id bigint generated always as identity primary key,
  name text not null,
  name_key text not null unique,
  joined_at date not null default current_date
);
-- Row level security on with no policies: only the server (service key) can read or write.
alter table residents enable row level security;
