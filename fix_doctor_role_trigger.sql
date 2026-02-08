-- Improvements to the new user handler
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  meta_role text;
  fullname text;
  default_roles jsonb;
begin
  -- Extract data from metadata with explicit logging/fallback
  -- The key in raw_user_meta_data should be 'role' as sent from the frontend
  meta_role := coalesce(new.raw_user_meta_data->>'role', 'patient');
  fullname := coalesce(new.raw_user_meta_data->>'full_name', 'New User');
  
  -- Logic to set the roles array based on the single role
  if meta_role = 'doctor' then
    default_roles := '["doctor"]'::jsonb;
  elsif meta_role = 'admin' then
    default_roles := '["admin"]'::jsonb;
  else
    -- Default/Fallback
    meta_role := 'patient';
    default_roles := '["patient"]'::jsonb;
  end if;

  -- Insert into public.profiles
  -- We use ON CONFLICT DO UPDATE to handle cases where potential race conditions occur
  -- or if the profile was created by another process.
  insert into public.profiles (id, full_name, email, role, roles, is_onboarded)
  values (
    new.id,
    fullname,
    new.email,
    meta_role,
    default_roles,
    false
  )
  on conflict (id) do update set
    role = excluded.role,
    roles = excluded.roles,
    full_name = excluded.full_name;

  return new;
end;
$$;

-- Recreate the trigger to ensure it uses the latest function version
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
