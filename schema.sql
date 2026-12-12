-- Run this whole file once in the Neon SQL editor.
create table if not exists subject_files (
  id serial primary key,
  subject text not null,
  name text not null,
  blob_path text not null,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists subject_files_subject_idx on subject_files (subject);

-- The old test table is no longer used. You can remove it when you are ready:
-- drop table if exists files;
