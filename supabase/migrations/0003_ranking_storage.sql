insert into storage.buckets (id, name, public, file_size_limit)
values ('ranking-raw-logs', 'ranking-raw-logs', false, 8388608)
on conflict (id) do nothing;

create policy "ranking raw logs: anon insert only"
on storage.objects for insert to anon
with check (bucket_id = 'ranking-raw-logs');
