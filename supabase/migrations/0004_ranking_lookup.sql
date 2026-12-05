create function ranking_session_by_hash(p_log_hash text)
returns uuid
language sql stable security definer set search_path = public as $$
  select id from ranking_sessions where log_hash = p_log_hash and status <> 'rejected'
$$;

revoke all on function ranking_session_by_hash from public;
grant execute on function ranking_session_by_hash to anon, authenticated;
