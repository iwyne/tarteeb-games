-- قراءة فقط: ما يغيّر شي وما يعرض بيانات لاعبين. شغّله بـ SQL Editor وقارن بالمتوقع.
select 'عمود ' || column_name as "الفحص", data_type as "القيمة", case column_name when 'k' then 'text' when 'v' then 'jsonb' when 't' then 'timestamp with time zone' else 'زايد' end as "المتوقع" from information_schema.columns where table_schema = 'public' and table_name = 'kv'
union all select 'RLS مفعّل', relrowsecurity::text, 'true' from pg_class where oid = 'public.kv'::regclass
union all select 'سياسات', count(*)::text, '0' from pg_policies where schemaname = 'public' and tablename = 'kv'
union all select 'المفتاح الأساسي', coalesce(string_agg(a.attname, ','), '-'), 'k' from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey) where i.indrelid = 'public.kv'::regclass and i.indisprimary
union all select 'تريقرات على الجدول', count(*)::text, '0' from pg_trigger where tgrelid = 'public.kv'::regclass and not tgisinternal
union all select 'القاعدة قراءة فقط', current_setting('default_transaction_read_only'), 'off'
union all select 'حجم القاعدة', pg_size_pretty(pg_database_size(current_database())), 'أقل من حد خطتك'
union all select 'إصدار PostgreSQL', current_setting('server_version'), '15 أو أحدث'
union all select 'مجلد التخزين عام', coalesce((select string_agg(id || '=' || public::text, ', ') from storage.buckets), '-'), 'gallery=true'
union all select 'سياسات سرد الملفات', count(*)::text, '0' from pg_policies where schemaname = 'storage' and tablename = 'objects' and cmd in ('SELECT', 'ALL');
