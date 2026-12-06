-- Anonyma besökare ska inte kunna anropa radering eller export via API:t.
-- Supabase ger nya funktioner körrättighet för anon som standard. Grundschemat
-- tog bort den, men bara för funktionerna som fanns då. Funktionerna svarade
-- ändå inget för anonyma (de kräver inloggning), men nu nekas anropet direkt.
-- Hittades av Supabase säkerhetskontroll (lint 0028) vid driftsättningen.
revoke execute on function public.delete_my_account() from public, anon;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.export_my_data() to authenticated;
