-- Enable RLS
alter table public.medical_records enable row level security;

-- Allow doctors to view all medical records (simplification for MVP)
create policy "Doctors can view all medical records"
on public.medical_records for select
using (
  exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'doctor'
  )
);

-- Allow doctors to insert medical records for any user
create policy "Doctors can insert medical records"
on public.medical_records for insert
with check (
  exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'doctor'
  )
);

-- Ensure storage bucket exists
insert into storage.buckets (id, name, public)
values ('medical-records', 'medical-records', false)
on conflict (id) do nothing;

-- Storage Policies
-- Allow authenticated users to view/download files
create policy "Authenticated users can view medical records"
on storage.objects for select
using ( bucket_id = 'medical-records' and auth.role() = 'authenticated' );

-- Allow authenticated users to upload files
create policy "Authenticated users can upload medical records"
on storage.objects for insert
with check ( bucket_id = 'medical-records' and auth.role() = 'authenticated' );
