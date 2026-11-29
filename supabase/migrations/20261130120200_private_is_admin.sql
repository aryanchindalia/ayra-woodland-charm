-- Keep the admin check out of the public API; row security policies still use it.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
alter function public.is_admin() set schema private;
