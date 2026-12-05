insert into ranking_players (player_key_hash)
select distinct 'legacy:' || s.player_id || ':' || lower(s.summary->>'player')
from ranking_sessions s
where s.summary->>'player' is not null
  and not exists (select 1 from ranking_players p where p.id = s.player_id and p.player_key_hash like 'legacy:%')
on conflict do nothing;

update ranking_sessions s set player_id = p.id
from ranking_players p
where s.summary->>'player' is not null
  and p.player_key_hash = 'legacy:' || s.player_id || ':' || lower(s.summary->>'player')
  and not exists (select 1 from ranking_players o where o.id = s.player_id and o.player_key_hash like 'legacy:%');
