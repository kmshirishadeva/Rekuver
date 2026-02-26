-- Rekuver Database Schema Migration
-- This migration creates the initial database schema for the Rekuver surgical care platform

-- 1. Hospital Table: Stores information about each hospital.
CREATE TABLE hospital (
    Hos_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT,
    city TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Doctor Table: Stores professional information for each doctor.
CREATE TABLE doctor (
    Doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    specialization TEXT,
    professional_registration_number TEXT UNIQUE NOT NULL,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Doc_Hosp Table: A junction table linking doctors to the hospitals they are affiliated with.
CREATE TABLE doc_hosp (
    Doc_Hos_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Doc_id UUID REFERENCES doctor(Doc_id) ON DELETE CASCADE,
    Hos_id UUID REFERENCES hospital(Hos_id) ON DELETE CASCADE,
    UNIQUE(Doc_id, Hos_id)
);

-- 4. Surgery Table: A master list of all possible surgery types.
CREATE TABLE surgery (
    Sug_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    category TEXT
);

-- 5. Sug_Doc_Hos Table: The core table defining a specific surgery offering.
-- This links a surgery, a doctor, and a hospital, and includes the price for that specific offering.
CREATE TABLE sug_doc_hos (
    sug_doc_hos_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Sug_id UUID REFERENCES surgery(Sug_id) ON DELETE CASCADE,
    Doc_id UUID REFERENCES doctor(Doc_id) ON DELETE CASCADE,
    Hos_id UUID REFERENCES hospital(Hos_id) ON DELETE CASCADE,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Patient Table: Stores patient information, linked to their authentication identity.
CREATE TABLE patient (
    Pid UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    date_of_birth DATE,
    contact_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Appointment Table: Manages the scheduling of appointments.
CREATE TABLE appointment (
    Ap_no UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Pid UUID REFERENCES patient(Pid) ON DELETE CASCADE,
    -- Links to the doctor/hospital affiliation for this appointment
    Doc_Hos_id UUID REFERENCES doc_hosp(Doc_Hos_id) ON DELETE SET NULL,
    appointment_datetime TIMESTAMPTZ NOT NULL,
    status TEXT DEFAULT 'pending', -- e.g., 'pending', 'confirmed', 'completed'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Surgery_Procedure Table: This links a confirmed appointment to the specific surgery offering the patient chose.
CREATE TABLE surgery_procedure (
    Pro_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Ap_no UUID REFERENCES appointment(Ap_no) ON DELETE CASCADE,
    sug_doc_hos_id UUID REFERENCES sug_doc_hos(sug_doc_hos_id) ON DELETE CASCADE,
    UNIQUE(Ap_no) -- An appointment should only link to one specific surgery procedure
);

-- Create indexes for better performance
CREATE INDEX idx_doc_hosp_doc_id ON doc_hosp(Doc_id);
CREATE INDEX idx_doc_hosp_hos_id ON doc_hosp(Hos_id);
CREATE INDEX idx_sug_doc_hos_sug_id ON sug_doc_hos(Sug_id);
CREATE INDEX idx_sug_doc_hos_doc_id ON sug_doc_hos(Doc_id);
CREATE INDEX idx_sug_doc_hos_hos_id ON sug_doc_hos(Hos_id);
CREATE INDEX idx_appointment_pid ON appointment(Pid);
CREATE INDEX idx_appointment_doc_hos_id ON appointment(Doc_Hos_id);
CREATE INDEX idx_appointment_datetime ON appointment(appointment_datetime);
CREATE INDEX idx_surgery_procedure_ap_no ON surgery_procedure(Ap_no);
CREATE INDEX idx_surgery_procedure_sug_doc_hos_id ON surgery_procedure(sug_doc_hos_id);

-- Enable Row Level Security (RLS) for data protection
ALTER TABLE hospital ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor ENABLE ROW LEVEL SECURITY;
ALTER TABLE doc_hosp ENABLE ROW LEVEL SECURITY;
ALTER TABLE surgery ENABLE ROW LEVEL SECURITY;
ALTER TABLE sug_doc_hos ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment ENABLE ROW LEVEL SECURITY;
ALTER TABLE surgery_procedure ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for public read access to hospitals, doctors, surgeries, and sug_doc_hos
-- (These will be visible to all users for searching)
CREATE POLICY "Public read access for hospitals" ON hospital FOR SELECT USING (true);
CREATE POLICY "Public read access for doctors" ON doctor FOR SELECT USING (true);
CREATE POLICY "Public read access for doc_hosp" ON doc_hosp FOR SELECT USING (true);
CREATE POLICY "Public read access for surgeries" ON surgery FOR SELECT USING (true);
CREATE POLICY "Public read access for sug_doc_hos" ON sug_doc_hos FOR SELECT USING (true);

-- Create RLS policies for patient data (only accessible by the patient themselves)
CREATE POLICY "Patients can view own data" ON patient FOR SELECT USING (auth.uid() = Pid);
CREATE POLICY "Patients can update own data" ON patient FOR UPDATE USING (auth.uid() = Pid);
CREATE POLICY "Patients can insert own data" ON patient FOR INSERT WITH CHECK (auth.uid() = Pid);

-- Create RLS policies for appointments (only accessible by the patient)
CREATE POLICY "Patients can view own appointments" ON appointment FOR SELECT USING (auth.uid() = Pid);
CREATE POLICY "Patients can create own appointments" ON appointment FOR INSERT WITH CHECK (auth.uid() = Pid);
CREATE POLICY "Patients can update own appointments" ON appointment FOR UPDATE USING (auth.uid() = Pid);

-- Create RLS policies for surgery procedures (only accessible by the patient)
CREATE POLICY "Patients can view own surgery procedures" ON surgery_procedure FOR SELECT USING (
    auth.uid() IN (SELECT Pid FROM appointment WHERE Ap_no = surgery_procedure.Ap_no)
);
CREATE POLICY "Patients can create own surgery procedures" ON surgery_procedure FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT Pid FROM appointment WHERE Ap_no = surgery_procedure.Ap_no)
);
