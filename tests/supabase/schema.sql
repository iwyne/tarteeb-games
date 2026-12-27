-- الجدول الوحيد اللي يحتاجه الموقع. شغّله بمشروع Supabase تجريبي وفاضي بس.
create table if not exists public.kv (k text primary key, v jsonb, t timestamptz default now());
alter table public.kv enable row level security; -- بدون سياسات: ما أحد يقرا ولا يكتب إلا مفتاح السيرفر
revoke all on public.kv from anon, authenticated;
