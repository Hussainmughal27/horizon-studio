-- =====================================================================
-- Run this AFTER you created your login user in Supabase
-- (Authentication > Users > Add user).
--
-- Change ONLY the email between the quotes, then press Run.
-- You should see "1" under rows affected.
-- =====================================================================

insert into public.admins (user_id)
select id from auth.users where email = 'hussainmugal10@gmail.com'
on conflict do nothing;

-- Check: this should list your email.
select u.email, a.created_at
from public.admins a join auth.users u on u.id = a.user_id;
