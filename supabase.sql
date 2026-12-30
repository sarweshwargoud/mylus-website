-- Replace the zero UUID with your owner UUID from Authentication > Users.
begin;
create function public.is_owner() returns boolean language sql stable security invoker
set search_path = '' as $$ select auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid $$;
create table public.biography (id integer primary key check(id=1), data jsonb not null);
create table public.messages(id bigint generated always as identity primary key, created_at timestamptz not null default now(), name text not null,email text not null,message text not null);
alter table public.biography enable row level security;
alter table public.messages enable row level security;
revoke all on public.biography,public.messages from anon,authenticated;
grant select on public.biography to anon,authenticated;
grant insert,update on public.biography to authenticated;
grant select on public.messages to authenticated;
grant insert on public.messages to service_role;
create policy public_read on public.biography for select using (true);
create policy edit on public.biography for all to authenticated using (public.is_owner()) with check(public.is_owner());
create policy owner_inbox on public.messages for select to authenticated using(public.is_owner());
create function public.throttle() returns trigger language plpgsql set search_path='' as $$
begin
perform pg_advisory_xact_lock(1642745);
if (select count(*) from public.messages where created_at>now()-interval '1 minute')>=10
or exists(select 1 from public.messages where lower(email)=lower(new.email) and created_at>now()-interval '30 seconds')
then raise exception 'rate limited'; end if;
return new;
end; $$;
create trigger message_limit before insert on public.messages for each row execute function public.throttle();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('media','media',true,5242880,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy owner_upload on storage.objects for insert to authenticated with check(bucket_id='media' and public.is_owner());
commit;
