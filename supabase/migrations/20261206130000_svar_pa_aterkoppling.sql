-- Tränaren kan svara på en begäran om återkoppling. Svaret syns för spelaren,
-- och klara begäranden (med eller utan svar) ligger kvar som historik under
-- spelaren i stället för att försvinna. De försvinner fortfarande när spelaren
-- lämnar gruppen (främmande nyckel till group_members).

alter table public.feedback_requests
  add column reply text check (char_length(reply) <= 1000),
  add column replied_at timestamptz;

-- Svarstiden sätts av databasen, inte av den som skriver. Ett tomt svar räknas
-- som inget svar.
create or replace function public.feedback_reply_time()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reply is distinct from old.reply then
    new.reply := nullif(btrim(new.reply), '');
    new.replied_at := case when new.reply is null then null else now() end;
  else
    new.replied_at := old.replied_at;
  end if;
  return new;
end;
$$;

create trigger feedback_reply_time
  before update on public.feedback_requests
  for each row execute function public.feedback_reply_time();

revoke all on function public.feedback_reply_time() from public, anon, authenticated;

-- Bara svaret går att skriva. Regeln "Återkoppling – markera klar (tränaren)"
-- gäller redan bara gruppens tränare, så spelaren kan inte svara sig själv.
grant update (reply) on public.feedback_requests to authenticated;
