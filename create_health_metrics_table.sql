-- Create health_metrics table for storing vital signs and health data
create table if not exists public.health_metrics (
  id uuid default gen_random_uuid() primary key,
  patient_id uuid references public.profiles(id) on delete cascade not null,
  metric_type text not null, -- 'heart_rate', 'blood_pressure', 'health_score', 'temperature', etc.
  value text not null, -- Stored as text for flexibility (e.g., "72", "120/80")
  unit text, -- 'BPM', 'mmHg', etc.
  recorded_at timestamptz default now(),
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.health_metrics enable row level security;

-- Policies for health_metrics
create policy "Patients can view own metrics"
on public.health_metrics for select
using (auth.uid() = patient_id);

create policy "Patients can insert own metrics"
on public.health_metrics for insert
with check (auth.uid() = patient_id);

create policy "Patients can update own metrics"
on public.health_metrics for update
using (auth.uid() = patient_id);

-- Add sample health metrics for demo
-- Note: Replace the patient_id with actual user IDs from your profiles table
-- This is just example data structure

-- Example: Insert metrics for a user
-- INSERT INTO public.health_metrics (patient_id, metric_type, value, unit, recorded_at)
-- VALUES
--   ('USER_UUID_HERE', 'heart_rate', '72', 'BPM', now() - interval '1 hour'),
--   ('USER_UUID_HERE', 'blood_pressure', '120/80', 'mmHg', now() - interval '1 hour'),
--   ('USER_UUID_HERE', 'health_score', '94', '/100', now() - interval '1 hour'),
--   ('USER_UUID_HERE', 'heart_rate', '68', 'BPM', now() - interval '1 day'),
--   ('USER_UUID_HERE', 'blood_pressure', '118/78', 'mmHg', now() - interval '1 day'),
--   ('USER_UUID_HERE', 'health_score', '92', '/100', now() - interval '1 day');
