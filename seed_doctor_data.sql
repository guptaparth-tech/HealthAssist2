-- Seed Doctor Data for HealthAssist
-- This script adds sample doctor profiles to the profiles table

-- First, ensure the doctor-specific columns exist
alter table public.profiles 
add column if not exists specialization text,
add column if not exists experience_years integer,
add column if not exists hospital_name text;

-- Insert doctor profiles
-- Note: These will have UUIDs but won't be linked to auth.users (can't log in)
-- This is sufficient for displaying on the patient doctors page

INSERT INTO public.profiles (id, email, full_name, role, specialization, experience_years, hospital_name, created_at)
VALUES
  -- Cardiologists
  (gen_random_uuid(), 'dr.sarah.chen@healthassist.com', 'Sarah Chen', 'doctor', 'Cardiologist', 15, 'HealthAssist Medical Center, New York', now()),
  (gen_random_uuid(), 'dr.michael.rodriguez@healthassist.com', 'Michael Rodriguez', 'doctor', 'Cardiologist', 22, 'Metropolitan Heart Institute, Boston', now()),
  
  -- Dermatologists
  (gen_random_uuid(), 'dr.emily.patel@healthassist.com', 'Emily Patel', 'doctor', 'Dermatologist', 8, 'Skin Care Institute, Los Angeles', now()),
  (gen_random_uuid(), 'dr.james.wilson@healthassist.com', 'James Wilson', 'doctor', 'Dermatologist', 12, 'Advanced Dermatology Clinic, Chicago', now()),
  
  -- Neurologists
  (gen_random_uuid(), 'dr.lisa.anderson@healthassist.com', 'Lisa Anderson', 'doctor', 'Neurologist', 18, 'Neuroscience Center, San Francisco', now()),
  (gen_random_uuid(), 'dr.david.kim@healthassist.com', 'David Kim', 'doctor', 'Neurologist', 10, 'Brain & Spine Institute, Seattle', now()),
  
  -- Pediatricians
  (gen_random_uuid(), 'dr.maria.garcia@healthassist.com', 'Maria Garcia', 'doctor', 'Pediatrician', 14, 'Children''s Health Center, Miami', now()),
  (gen_random_uuid(), 'dr.robert.thompson@healthassist.com', 'Robert Thompson', 'doctor', 'Pediatrician', 20, 'Kids Care Medical Group, Austin', now()),
  
  -- Orthopedic Surgeons
  (gen_random_uuid(), 'dr.jennifer.lee@healthassist.com', 'Jennifer Lee', 'doctor', 'Orthopedic Surgeon', 16, 'Sports Medicine & Orthopedics, Denver', now()),
  (gen_random_uuid(), 'dr.william.brown@healthassist.com', 'William Brown', 'doctor', 'Orthopedic Surgeon', 25, 'Joint Replacement Center, Phoenix', now()),
  
  -- ENT Specialists
  (gen_random_uuid(), 'dr.amanda.taylor@healthassist.com', 'Amanda Taylor', 'doctor', 'ENT Specialist', 11, 'Ear, Nose & Throat Clinic, Portland', now()),
  (gen_random_uuid(), 'dr.christopher.martinez@healthassist.com', 'Christopher Martinez', 'doctor', 'ENT Specialist', 9, 'Head & Neck Institute, Atlanta', now()),
  
  -- General Physicians
  (gen_random_uuid(), 'dr.rachel.white@healthassist.com', 'Rachel White', 'doctor', 'General Physician', 7, 'HealthAssist Medical Center, New York', now()),
  (gen_random_uuid(), 'dr.kevin.johnson@healthassist.com', 'Kevin Johnson', 'doctor', 'General Physician', 13, 'Primary Care Associates, Nashville', now()),
  
  -- Psychiatrists
  (gen_random_uuid(), 'dr.sophia.nguyen@healthassist.com', 'Sophia Nguyen', 'doctor', 'Psychiatrist', 12, 'Mental Health Center, San Diego', now())
ON CONFLICT (id) DO NOTHING;
