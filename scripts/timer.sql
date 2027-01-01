-- The timers, run by Supabase because GitHub's own timer stopped starting jobs. Run once in the Supabase SQL editor.
-- Needs a secret named github_timer_key in Supabase Vault: a GitHub fine-grained token for this repository only, with
-- "Actions: Read and write" and nothing else. No key is stored in this file.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create schema if not exists timer;   -- not one of the schemas the data API shows

create or replace function timer.start_job(workflow text, inputs jsonb default '{}') returns bigint
language plpgsql security definer set search_path = '' as $$
declare key text;
begin
  select decrypted_secret into key from vault.decrypted_secrets where name = 'github_timer_key';
  if key is null then raise exception 'github_timer_key is missing in Vault'; end if;
  return net.http_post(
    url := 'https://api.github.com/repos/NavaprettamN/instagram-content-engine/actions/workflows/' || workflow || '/dispatches',
    body := jsonb_build_object('ref', 'main', 'inputs', inputs),
    headers := jsonb_build_object('Authorization', 'Bearer ' || key, 'Accept', 'application/vnd.github+json',
                                  'Content-Type', 'application/json', 'User-Agent', 'supabase-timer'));
end $$;
revoke all on function timer.start_job(text, jsonb) from public;

-- 20:31 IST, then every half hour until 23:01 in case a run fails; if_due means a second run posts nothing
select cron.schedule('daily-short', '1,31 15-17 * * *', $$select timer.start_job('shorts.yml', '{"dry_run": "false", "if_due": "true"}')$$);
-- the same for 13:00 IST: 13:01 to 15:01. Since 2027-01-01 SLOTS has no 13:00, so these runs post nothing
select cron.schedule('midday-short', '1,31 7-9 * * *', $$select timer.start_job('shorts.yml', '{"dry_run": "false", "if_due": "true"}')$$);
-- the Instagram sign-in ends after about 60 days; renewed twice a month
select cron.schedule('renew-instagram', '0 4 1,15 * *', $$select timer.start_job('refresh_token.yml')$$);
