alter table ranking_sessions drop constraint if exists ranking_sessions_total_turns_check;
alter table ranking_sessions add constraint ranking_sessions_total_turns_check check (total_turns >= 15);
