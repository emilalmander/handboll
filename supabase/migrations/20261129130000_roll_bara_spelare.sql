-- Nya konton blir alltid spelare. Tidigare kunde rollen 'coach' skickas med
-- vid registreringen (user metadata), vilket gjorde det möjligt att själv bli
-- tränare. Tränarrollen ska i stället tilldelas av den som driver tjänsten
-- (t.ex. i Supabase SQL-editor) när tränarfunktionerna finns.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role, privacy_ack_at)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60),
    'player',
    case when (new.raw_user_meta_data ->> 'privacy_ack') = 'true' then now() else null end
  );
  return new;
end;
$$;
