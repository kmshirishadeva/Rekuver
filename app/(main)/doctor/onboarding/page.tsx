'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Label } from '@/components/ui/label'
import { CalendarIcon, Plus, Trash2, CheckCircle2, Check, ChevronsUpDown } from 'lucide-react'
import { FileUpload } from '@/components/ui/file-upload'
import { format } from 'date-fns'
import { toast } from '@/lib/sonner'
import { cn } from '@/lib/utils'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { completeDoctorOnboardingWithFiles } from '@/lib/doctor-onboarding-api-with-files'

// Validation schema
const doctorOnboardingSchema = z.object({
  // Section 1: Identity & Contact
  fullName: z.string().min(2, 'Full name is required'),
  gender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.date({ message: 'Date of birth is required' }),
  age: z.number().min(18, 'Age must be at least 18').max(100, 'Age must be at most 100'),
  mobileNumber: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),
  email: z.string().email('Invalid email address'),
  addressLine1: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Must be 6 digits'),
  country: z.string().min(1, 'Country is required'),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
  permanentCity: z.string().min(1, 'Permanent city is required'),
  permanentState: z.string().min(1, 'Permanent state is required'),
  permanentPincode: z.string().regex(/^\d{6}$/, 'Must be 6 digits'),
  permanentCountry: z.string().min(1, 'Permanent country is required'),
  practiceAddress: z.string().min(1, 'Practice address is required'),
  practiceCity: z.string().min(1, 'Practice city is required'),
  practiceState: z.string().min(1, 'Practice state is required'),
  practicePincode: z.string().regex(/^\d{6}$/, 'Must be 6 digits'),
  practiceCountry: z.string().min(1, 'Practice country is required'),
  photo: z.any().optional(), // Made optional for testing
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  aadhaarNumber: z.string().regex(/^\d{12}$/, 'Aadhaar must be 12 digits').optional(),
  aadhaarDocument: z.any().optional(), // Aadhaar document upload
  emergencyContactName: z.string().min(1, 'Emergency contact name is required'),
  emergencyContactRelation: z.string().min(1, 'Emergency contact relation is required'),
  emergencyContactPhone: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),

  // Section 2: Medical Registration
  medicalCouncil: z.string().min(1, 'Medical council is required'),
  registrationNumber: z.string().min(1, 'Registration number is required'),
  registrationYear: z.string().regex(/^\d{4}$/, 'Must be a valid year'),
  validity: z.string().regex(/^\d{2}-\d{4}$/, 'Must be in MM-YYYY format'),
  registrationCertificate: z.any().optional(), // Made optional for testing
  primarySpecialty: z.string().min(1, 'Primary specialty is required'),
  subspecialties: z.array(z.string()).optional(),

  // Section 3: Education Profile
  highestQualification: z.string().min(1, 'Qualification is required'),
  otherHighestQualification: z.string().optional(),
  qualifications: z.array(z.object({
    degree: z.string().min(1, 'Degree is required'),
    college: z.string().min(1, 'College/Institution is required'),
    university: z.string().min(1, 'University/Board is required'),
    year: z.string().min(1, 'Year of completion is required'),
    certificate: z.any().optional(),
  })).min(1, 'At least one qualification is required'),

  // Section 4: Professional Experience & Privileges
  postMBBSExperience: z.string().min(1, 'Post-MBBS experience is required'),
  postPGExperience: z.string().optional(),
  postSuperSpecialtyExperience: z.string().optional(),
  currentPrimaryHospital: z.object({
    name: z.string().min(1, 'Hospital name is required'),
    roleType: z.string().min(1, 'Role type is required'),
    roleDesignation: z.string().min(1, 'Role designation is required'),
    clinicalPrivilege: z.string().optional(),
    privilegeValidTo: z.string().optional(),
  }),
  otherAffiliations: z.array(z.object({
    name: z.string().min(1, 'Hospital name is required'),
    roleType: z.string().min(1, 'Role type is required'),
    roleDesignation: z.string().min(1, 'Role designation is required'),
    clinicalPrivilege: z.string().optional(),
    privilegeValidTo: z.string().optional(),
  })).optional(),
  disciplinaryDeclaration: z.enum(['yes', 'no']),
  disciplinaryDetails: z.string().optional(),

  // Section 5: Practice Setup
  consultationModes: z.array(z.string()).min(1, 'Select at least one mode'),
  opdSchedule: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  })).min(1, 'Add at least one OPD schedule'),
  teleconsultSlots: z.string().optional(),
  consultationFee: z.string().min(1, 'Consultation fee is required'),
  followUpFee: z.string().optional(),
  followUpWindow: z.string().optional(),
  cancellationPolicy: z.string().min(1, 'Cancellation policy is required'),

  // Section 6: KYC, Tax & Payouts
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format'),
  nameOnPan: z.string().min(1, 'Name on PAN is required'),
  gstin: z.string().optional(),
  bankAccountHolder: z.string().min(1, 'Account holder name is required'),
  accountNumber: z.string().min(1, 'Account number is required'),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  bankName: z.string().min(1, 'Bank name is required'),
  bankBranch: z.string().min(1, 'Branch is required'),
  cancelledCheque: z.any().optional(), // Made optional for testing
  upiId: z.string().optional(),

  // Section 7: Compliance & Consent
  termsConsent: z.boolean().refine((val) => val === true, 'Must accept terms'),
  telemedicineConsent: z.boolean().optional(),
  phiConsent: z.boolean().refine((val) => val === true, 'Must acknowledge PHI handling'),
  marketingConsent: z.boolean().optional(),

  // Section 8: Public Profile
  shortBio: z.string().min(100, 'Minimum 100 characters').max(250, 'Maximum 250 characters'),
  detailedBio: z.string().optional(),
  servicesOffered: z.string().min(1, 'Services offered is required'),
  educationAwards: z.string().optional(),
  socialLinks: z.string().optional(),

  // Section 9: Platform Access & Verification
  preferredDisplayName: z.string().min(1, 'Display name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  twoFactorMethod: z.enum(['sms', 'email', 'authenticator']),
  verificationCallWindow: z.string().min(1, 'Verification window is required'),
  authorizedSignature: z.string().min(1, 'Signature/declaration is required'),
  signatureDate: z.string().min(1, 'Date is required'),
  signaturePlace: z.string().min(1, 'Place is required'),
})

type DoctorOnboardingFormData = z.infer<typeof doctorOnboardingSchema>

const STEPS = [
  { id: 1, title: 'Identity & Contact', description: 'Basic personal information' },
  { id: 2, title: 'Medical Registration', description: 'Registration credentials' },
  { id: 3, title: 'Education Profile', description: 'Academic qualifications' },
  { id: 4, title: 'Experience & Privileges', description: 'Professional background' },
  { id: 5, title: 'Practice Setup', description: 'Scheduling and fees' },
  { id: 6, title: 'KYC & Payouts', description: 'Tax and banking details' },
  { id: 7, title: 'Compliance', description: 'Consents and declarations' },
  { id: 8, title: 'Public Profile', description: 'Patient-facing information' },
  { id: 9, title: 'Verification', description: 'Platform access setup' },
]

// Specialty and Subspecialty mapping
const SPECIALTY_MAP: Record<string, string[]> = {
    "General Medicine (MD)": [
      "Cardiology",
      "Endocrinology",
      "Gastroenterology",
      "Medical Oncology",
      "Nephrology",
      "Neurology",
      "Clinical Hematology",
      "Clinical Pharmacology",
      "Pulmonary Medicine (Respiratory / Critical Care)",
      "Rheumatology / Clinical Immunology",
      "Infectious Diseases",
      "Geriatric Medicine"
    ],
  
    "General Surgery (MS)": [
      "Cardiothoracic & Vascular Surgery (CTVS)",
      "Neurosurgery",
      "Urology",
      "Plastic & Reconstructive Surgery",
      "Paediatric Surgery",
      "Surgical Gastroenterology",
      "Surgical Oncology",
      "Endocrine Surgery",
      "Vascular Surgery"
    ],
  
    "Pediatrics (MD)": [
      "Neonatology",
      "Paediatric Cardiology",
      "Paediatric Neurology",
      "Paediatric Nephrology",
      "Paediatric Gastroenterology",
      "Paediatric Oncology / Hemato-Oncology",
      "Paediatric Critical Care",
      "Paediatric Endocrinology"
    ],
  
    "Anaesthesiology (MD)": [
      "Critical Care Medicine",
      "Cardiac Anaesthesia",
      "Neuro-Anaesthesia",
      "Paediatric Anaesthesia",
      "Pain Medicine"
    ],
  
    "Radiodiagnosis (MD)": [
      "Neuroradiology",
      "Interventional Radiology",
      "Onco-Imaging",
      "Nuclear Medicine"
    ],
  
    "Psychiatry (MD)": [
      "Child & Adolescent Psychiatry",
      "Addiction Psychiatry",
      "Geriatric Psychiatry",
      "Neuropsychiatry"
    ],
  
    "Dermatology, Venereology & Leprosy (MD DVL)": [
      "Dermatoimmunology",
      "Pediatric Dermatology",
      "Aesthetic & Laser Medicine",
      "Dermatopathology"
    ],
  
    "Obstetrics & Gynaecology (MD/MS)": [
      "Reproductive Medicine / Infertility",
      "Gynaecologic Oncology",
      "Fetal Medicine",
      "Uro-Gynaecology"
    ],
  
    "Pathology (MD)": [
      "Hematopathology",
      "Immunohematology & Blood Transfusion",
      "Oncopathology",
      "Cytogenetics / Molecular Pathology"
    ],
  
    "Microbiology (MD)": [
      "Virology",
      "Immunology",
      "Infectious Diseases"
    ],
  
    "Pharmacology (MD)": [
      "Clinical Pharmacology",
      "Toxicology",
      "Regulatory Pharmacology"
    ],
  
    "Pulmonary Medicine / TB & Respiratory Diseases (MD)": [
      "Pulmonary & Critical Care Medicine",
      "Interventional Pulmonology",
      "Sleep Medicine"
    ],
  
    "Emergency Medicine (MD)": [
      "Critical Care Medicine",
      "Trauma Care",
      "Disaster Medicine"
    ],
  
    "Physical Medicine & Rehabilitation (MD)": [
      "Neurorehabilitation",
      "Paediatric Rehabilitation",
      "Pain & Palliative Medicine"
    ],
  
    "Community Medicine / Preventive & Social Medicine (MD)": [
      "Epidemiology",
      "Public Health / Health Management",
      "Occupational Health",
      "Biostatistics"
    ],
  
    "Nuclear Medicine (MD)": [
      "Nuclear Cardiology",
      "Onco-Imaging / PET Imaging"
    ],
  
    "Forensic Medicine (MD)": [
      "Forensic Toxicology",
      "Forensic Pathology"
    ],
  
    "Basic Medical Sciences (MD Anatomy / Physiology / Biochemistry / Pharmacology)": [
      "Clinical Biochemistry",
      "Neurophysiology",
      "Molecular Medicine",
      "Clinical Pharmacology"
    ],
  
    "Orthopaedics (MS)": [
      "Spine Surgery",
      "Joint Replacement (Arthroplasty)",
      "Orthopaedic Oncology",
      "Sports Medicine",
      "Paediatric Orthopaedics"
    ],
  
    "ENT (Otorhinolaryngology) (MS)": [
      "Head & Neck Surgery",
      "Neurotology",
      "Skull Base Surgery",
      "Voice & Laryngology"
    ],
  
    "Ophthalmology (MS)": [
      "Vitreo-Retinal Surgery",
      "Cornea & Refractive Surgery",
      "Glaucoma",
      "Paediatric Ophthalmology",
      "Oculoplasty"
    ],
  
    "Radiation Oncology / Radiotherapy (MD)": [
      "Medical Oncology",
      "Palliative Medicine",
      "Nuclear Oncology"
    ],
  
    "Transfusion Medicine (MD)": [
      "Immunohematology",
      "Cellular Therapy",
      "Transplant Immunology"
    ],
  
    "Immunohematology & Blood Transfusion (MD)": [
      "Hematopathology",
      "Transplant Immunology",
      "Cellular Therapy"
    ],
  
    "Dental Specialities (MDS)": [
      "Oral Oncology",
      "Maxillofacial Surgery",
      "Orthodontics Super-Specialisation",
      "Implantology"
    ]
}
const MEDICAL_COUNCILS = [
  'National Medical Commission (NMC)',
  'National Commission for Indian System of Medicine (NCISM)', 
  'Medical Council of India (MCI)',
  'Andhra Pradesh Medical Council',
  'Arunachal Pradesh Medical Council',
  'Assam Medical Council',
  'Bhopal Medical Council',
  'Bihar Medical Council',
  'Bombay Medical Council (Mumbai)',
  'Chhattisgarh Medical Council',
  'Delhi Medical Council',
  'Goa Medical Council',
  'Gujarat Medical Council',
  'Haryana Medical (Dental & Medical) Council',
  'Himachal Pradesh Medical Council',
  'Jammu & Kashmir Medical Council',
  'Jharkhand Medical Council',
  'Karnataka Medical Council',
  'Kerala State Medical Councils (Modern Medicine & Indian Systems)',
  'Madhya Pradesh Medical Council',
  'Maharashtra Medical Council',
  'Mizoram Medical Council',
  'Nagaland Medical Council',
  'Orissa Council of Medical Registration (Odisha)',
  'Punjab Medical Council',
  'Rajasthan Medical Council',
  'Sikkim Medical Council',
  'Tamil Nadu Medical Council',
  'Travancore Medical Council (Cochin)',
  'Telangana Medical Council',
  'Tripura Medical Council',
  'Uttar Pradesh Medical Council',
  'Uttarakhand Medical Council',
  'West Bengal Medical Council'
]

const QUALIFICATIONS = [
  'MD - Doctor of Medicine (Postgraduate)',
  'MS - Master of Surgery',
  'DNB - Diplomate of National Board',
  'MDS - Master of Dental Surgery',
  'DM - Doctorate of Medicine (Super Specialty)',
  'MCh - Master of Chirurgiae (Super Specialty Surgery)',
  'FNB - Fellowship of National Board',
  'FRCS - Fellow of Royal College of Surgeons',
  'MRCP - Member of Royal College of Physicians',
  'FCPS - Fellow of College of Physicians and Surgeons',
  'PhD - Doctor of Philosophy',
  'DrPH - Doctor of Public Health',
  'DSc - Doctor of Science',
  'Other - Please specify'
]

const MEDICAL_DEGREES = [
  // Category Headers
  '── Undergraduate Degrees ──',
  
  // Undergraduate Degrees
  'MBBS - Bachelor of Medicine and Bachelor of Surgery',
  'BDS - Bachelor of Dental Surgery',
  'BAMS - Bachelor of Ayurvedic Medicine and Surgery',
  'BHMS - Bachelor of Homeopathic Medicine and Surgery',
  'BUMS - Bachelor of Unani Medicine and Surgery',
  'BNYS - Bachelor of Naturopathy and Yogic Sciences',
  'BSMS - Bachelor of Siddha Medicine and Surgery',
  'B.V.Sc - Bachelor of Veterinary Science',
  'B.Pharm - Bachelor of Pharmacy',
  'B.Sc Nursing',
  
  '── Postgraduate Degrees - MD ──',
  
  // Postgraduate Degrees - Medical (MD)
  'MD - General Medicine',
  'MD - Pediatrics',
  'MD - Anesthesiology',
  'MD - Dermatology, Venereology & Leprosy',
  'MD - Psychiatry',
  'MD - Radio-diagnosis / Radiology',
  'MD - Emergency Medicine',
  'MD - Pathology',
  'MD - Microbiology',
  'MD - Biochemistry',
  'MD - Physiology',
  'MD - Pharmacology',
  'MD - Anatomy',
  'MD - Forensic Medicine',
  'MD - Community Medicine / Preventive & Social Medicine',
  'MD - Respiratory Medicine / Pulmonary Medicine',
  'MD - Tuberculosis & Respiratory Diseases',
  'MD - Obstetrics & Gynecology',
  'MD - Geriatrics',
  'MD - Physical Medicine & Rehabilitation',
  'MD - Palliative Medicine',
  'MD - Transfusion Medicine',
  'MD - Nuclear Medicine',
  'MD - Tropical Medicine',
  'MD - Immunohematology & Blood Transfusion',
  'MD - Sports Medicine',
  'MD - Aviation Medicine',
  'MD - Marine Medicine',
  
  '── Postgraduate Degrees - MS ──',
  
  // Postgraduate Degrees - Surgical (MS)
  'MS - General Surgery',
  'MS - Ophthalmology',
  'MS - Orthopedics',
  'MS - ENT (Otorhinolaryngology)',
  'MS - Obstetrics & Gynecology',
  'MS - Anatomy',
  
  '── Diploma Courses ──',
  
  // Diploma Courses
  'Diploma in Child Health (DCH)',
  'Diploma in Anesthesiology (DA)',
  'Diploma in Gynecology & Obstetrics (DGO)',
  'Diploma in Orthopedics (D.Ortho)',
  'Diploma in Ophthalmology (DO)',
  'Diploma in Otorhinolaryngology (DLO)',
  'Diploma in Dermatology, Venereology & Leprosy (DDVL)',
  'Diploma in Tuberculosis & Chest Diseases (DTCD)',
  'Diploma in Psychological Medicine (DPM)',
  'Diploma in Public Health (DPH)',
  'Diploma in Medical Radio Diagnosis (DMRD)',
  'Diploma in Clinical Pathology (DCP)',
  
  '── DNB (Diplomate of National Board) ──',
  
  // DNB (Diplomate of National Board)
  'DNB - General Medicine',
  'DNB - General Surgery',
  'DNB - Pediatrics',
  'DNB - Obstetrics & Gynecology',
  'DNB - Orthopedics',
  'DNB - Anesthesiology',
  'DNB - Ophthalmology',
  'DNB - ENT',
  'DNB - Dermatology & Venereology',
  'DNB - Psychiatry',
  'DNB - Radiology',
  'DNB - Emergency Medicine',
  'DNB - Respiratory Diseases',
  'DNB - Family Medicine',
  'DNB - Pathology',
  
  '── Super Specialty Degrees - DM ──',
  
  // Super Specialty Degrees (DM)
  'DM - Cardiology',
  'DM - Neurology',
  'DM - Nephrology',
  'DM - Gastroenterology',
  'DM - Endocrinology',
  'DM - Medical Oncology',
  'DM - Clinical Hematology',
  'DM - Rheumatology',
  'DM - Critical Care Medicine',
  'DM - Neonatology',
  'DM - Pediatric Cardiology',
  'DM - Pediatric Neurology',
  'DM - Pediatric Nephrology',
  'DM - Pediatric Gastroenterology',
  'DM - Neuroradiology',
  'DM - Interventional Radiology',
  'DM - Clinical Pharmacology',
  'DM - Clinical Immunology & Rheumatology',
  'DM - Hepatology',
  'DM - Infectious Diseases',
  'DM - Palliative Medicine',
  'DM - Geriatric Medicine',
  
  '── Super Specialty Degrees - MCh ──',
  
  // Super Specialty Degrees (MCh)
  'MCh - Cardiothoracic & Vascular Surgery (CTVS)',
  'MCh - Neurosurgery',
  'MCh - Urology',
  'MCh - Plastic & Reconstructive Surgery',
  'MCh - Pediatric Surgery',
  'MCh - Surgical Oncology',
  'MCh - Surgical Gastroenterology',
  'MCh - Hand Surgery',
  'MCh - Vascular Surgery',
  'MCh - Endocrine Surgery',
  'MCh - Trauma Surgery & Critical Care',
  
  '── Dental Postgraduate - MDS ──',
  
  // Dental Postgraduate
  'MDS - Oral & Maxillofacial Surgery',
  'MDS - Orthodontics',
  'MDS - Prosthodontics',
  'MDS - Periodontics',
  'MDS - Conservative Dentistry & Endodontics',
  'MDS - Oral Medicine & Radiology',
  'MDS - Pedodontics',
  'MDS - Oral Pathology',
  'MDS - Public Health Dentistry',
  
  '── Fellowship Degrees ──',
  
  // Fellowship Degrees
  'FNB - Fellowship of National Board',
  'FRCS - Fellow of Royal College of Surgeons',
  'MRCP - Member of Royal College of Physicians',
  'FCPS - Fellow of College of Physicians and Surgeons',
  'Fellowship in Minimal Access Surgery',
  'Fellowship in Reproductive Medicine',
  'Fellowship in Interventional Cardiology',
  'Fellowship in Vitreo-Retinal Surgery',
  'Fellowship in Spine Surgery',
  'Fellowship in Joint Replacement',
  'Fellowship in Pediatric Intensive Care',
  'Fellowship in Neonatology',
  
  '── Research Degrees ──',
  
  // Research Degrees
  'PhD - Doctor of Philosophy',
  'DrPH - Doctor of Public Health',
  'DSc - Doctor of Science',
  
  '── Other Medical Qualifications ──',
  
  // Other Medical Qualifications
  'M.Sc - Medical Microbiology',
  'M.Sc - Clinical Embryology',
  'M.Sc - Medical Biochemistry',
  'M.Ch - Master of Surgery (Ireland)',
  'DTMH - Diploma in Tropical Medicine & Hygiene',
  'Other',
]


const LANGUAGES = [
  'English',
  'Hindi',
  'Marathi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Gujarati',
]

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const ROLE_TYPES = ['Primary', 'Visiting', 'Consulting']

function DoctorOnboardingForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const router = useRouter()
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // Load saved data from localStorage on mount
  const loadSavedData = () => {
    try {
      const saved = localStorage.getItem('doctorOnboardingData')
      if (saved) {
        const parsed = JSON.parse(saved)
        // Convert date strings back to Date objects
        if (parsed.dateOfBirth) {
          parsed.dateOfBirth = new Date(parsed.dateOfBirth)
        }
        return parsed
      }
    } catch (error) {
      console.error('Error loading saved data:', error)
    }
    return undefined
  }

  const savedData = loadSavedData()

  const form = useForm<DoctorOnboardingFormData>({
    resolver: zodResolver(doctorOnboardingSchema),
    defaultValues: savedData || {
      // Section 1
      fullName: 'Dr. Meera Srinivasan',
      gender: 'female',
      dateOfBirth: new Date('1989-07-22'),
      age: 35,
      mobileNumber: '8765432109',
      email: 'meera.srinivasan@pediatriccare.in',
      addressLine1: 'Greenwood Residency, Block C, Flat 304',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      country: 'India',
      permanentAddress: 'Srinivasan House, Indiranagar, 100 Feet Road',
      permanentCity: 'Bangalore',
      permanentState: 'Karnataka',
      permanentPincode: '560038',
      permanentCountry: 'India',
      practiceAddress: 'Manipal Hospitals, Old Airport Road',
      practiceCity: 'Bangalore',
      practiceState: 'Karnataka',
      practicePincode: '560017',
      practiceCountry: 'India',
      photo: [],
      languages: ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu'],
      aadhaarNumber: '456789012345',
      emergencyContactName: 'Rajesh Srinivasan',
      emergencyContactRelation: 'Brother',
      emergencyContactPhone: '8765432108',
      
      // Section 2
      medicalCouncil: 'Karnataka Medical Council',
      registrationNumber: 'KA-89234',
      registrationYear: '2014',
      validity: '07-2034',
      registrationCertificate: [],
      primarySpecialty: 'Pediatrics',
      subspecialties: ['Neonatology', 'Pediatric Critical Care', 'Pediatric Pulmonology', 'Developmental Pediatrics'],
      
      // Section 3
      highestQualification: 'MD - Doctor of Medicine (Specialty)',
      otherHighestQualification: '',
      qualifications: [{
        degree: 'MBBS - Bachelor of Medicine and Bachelor of Surgery',
        college: 'Bangalore Medical College and Research Institute',
        university: 'Rajiv Gandhi University of Health Sciences',
        year: '2012',
        certificate: [],
      }, {
        degree: 'MD - Pediatrics',
        college: 'St. John\'s Medical College',
        university: 'Rajiv Gandhi University of Health Sciences',
        year: '2016',
        certificate: [],
      }],
      
      // Section 4
      postMBBSExperience: '12',
      postPGExperience: '8',
      postSuperSpecialtyExperience: '',
      currentPrimaryHospital: {
        name: 'Manipal Hospitals Bangalore',
        roleType: 'Primary',
        roleDesignation: 'Consultant Pediatrician',
        clinicalPrivilege: 'OPD, IP, PICU, NICU, Pediatric Procedures, Vaccination, Growth Monitoring',
        privilegeValidTo: '2034-07-31',
      },
      otherAffiliations: [
        { 
          name: 'Apollo Hospitals Bannerghatta', 
          roleType: 'Visiting', 
          roleDesignation: 'Pediatrician',
          clinicalPrivilege: 'OPD, Pediatric Consultation, Vaccination',
          privilegeValidTo: '2033-12-31',
        },
        { 
          name: 'Fortis Hospital Bangalore', 
          roleType: 'Consulting', 
          roleDesignation: 'Pediatric Consultant',
          clinicalPrivilege: 'OPD, Teleconsultation, Pediatric Care',
          privilegeValidTo: '2032-06-30',
        }
      ],
      disciplinaryDeclaration: 'no',
      disciplinaryDetails: '',
      
      // Section 5
      consultationModes: ['In-person', 'Tele-consult', 'Both'],
      opdSchedule: [
        { day: 'Monday', startTime: '09:00', endTime: '12:00' },
        { day: 'Tuesday', startTime: '09:00', endTime: '12:00' },
        { day: 'Wednesday', startTime: '09:00', endTime: '12:00' },
        { day: 'Thursday', startTime: '09:00', endTime: '12:00' },
        { day: 'Friday', startTime: '09:00', endTime: '12:00' },
        { day: 'Saturday', startTime: '10:00', endTime: '13:00' }
      ],
      teleconsultSlots: 'Mon-Fri 2:00 PM - 4:00 PM, Sun 11:00 AM - 1:00 PM',
      consultationFee: '1500',
      followUpFee: '1000',
      followUpWindow: '30 days',
      cancellationPolicy: '12 hours notice required for cancellation or rescheduling',
      
      // Section 6
      pan: 'MSRIN8907L',
      nameOnPan: 'Dr. Meera Srinivasan',
      gstin: '29MSRIN8907L2Z8',
      bankAccountHolder: 'Dr. Meera Srinivasan',
      accountNumber: '456789012345',
      ifsc: 'ICIC0004567',
      bankName: 'ICICI Bank',
      bankBranch: 'Indiranagar Branch',
      cancelledCheque: [],
      upiId: 'meera.srinivasan@icici',
      
      // Section 7
      termsConsent: true,
      telemedicineConsent: true,
      phiConsent: true,
      marketingConsent: true,
      
      // Section 8
      shortBio: 'Dedicated pediatrician with 12 years of experience, specializing in neonatology and pediatric critical care. Passionate about providing comprehensive healthcare for children from newborns to adolescents. Expert in managing pediatric emergencies, growth monitoring, and developmental assessments.',
      detailedBio: 'Dr. Meera Srinivasan is a compassionate and experienced pediatrician with over 12 years of clinical practice dedicated to the health and well-being of children. She completed her MBBS from Bangalore Medical College and Research Institute in 2012, followed by MD in Pediatrics from St. John\'s Medical College, Bangalore in 2016. Dr. Srinivasan specializes in neonatology, pediatric critical care, pediatric pulmonology, and developmental pediatrics. She has extensive experience in managing premature babies, pediatric emergencies, respiratory conditions, and developmental disorders. With a patient-centric approach, Dr. Srinivasan has treated thousands of children and is known for her gentle demeanor and ability to connect with both children and their parents. She is actively involved in pediatric research and has presented papers at various national conferences. Dr. Srinivasan is a member of the Indian Academy of Pediatrics and is committed to staying updated with the latest advances in pediatric medicine to provide the best possible care for her young patients.',
      servicesOffered: 'Pediatric consultation, newborn care, vaccination, growth monitoring, developmental assessment, pediatric emergency care, respiratory conditions treatment, fever management, nutrition counseling, adolescent health, teleconsultation, pediatric follow-up care',
      educationAwards: 'Best Pediatrician Award - Karnataka Medical Association (2023), Excellence in Neonatal Care (2022), Outstanding Service in Pediatric Medicine (2021), Young Achiever in Pediatrics (2020)',
      socialLinks: 'https://linkedin.com/in/meerasrinivasan-pediatrics, https://twitter.com/drmeerasrini, https://instagram.com/drmeerasrinivasan',
      
      // Section 9
      preferredDisplayName: 'Dr. Meera Srinivasan',
      username: 'drmeerasrinivasan',
      twoFactorMethod: 'email',
      verificationCallWindow: '11 AM - 1 PM',
      authorizedSignature: 'Dr. Meera Srinivasan',
      signatureDate: new Date().toISOString().split('T')[0],
      signaturePlace: 'Bangalore',
    },
    mode: 'onBlur',
  })

  // Auto-save form data when it changes
  useEffect(() => {
    let timeoutId: NodeJS.Timeout | null = null
    
    const subscription = form.watch(() => {
      // Clear previous timeout
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      
      // Debounce auto-save
      timeoutId = setTimeout(() => {
        const formData = form.getValues()
        const serializableData = { ...formData }
        
        // Convert File objects to metadata for storage
        if (serializableData.photo && Array.isArray(serializableData.photo) && serializableData.photo.length > 0) {
          serializableData.photo = serializableData.photo.map((file: any) => {
            if (file instanceof File) {
              return { name: file.name, size: file.size, type: file.type, lastModified: file.lastModified, _isFile: true }
            }
            return file
          })
        }
        if (serializableData.aadhaarDocument && Array.isArray(serializableData.aadhaarDocument) && serializableData.aadhaarDocument.length > 0) {
          serializableData.aadhaarDocument = serializableData.aadhaarDocument.map((file: any) => {
            if (file instanceof File) {
              return { name: file.name, size: file.size, type: file.type, lastModified: file.lastModified, _isFile: true }
            }
            return file
          })
        }
        
        localStorage.setItem('doctorOnboardingData', JSON.stringify(serializableData))
      }, 1000) // Debounce by 1 second
    })
    
    return () => {
      subscription.unsubscribe()
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [form])

  // Track if component is mounted to avoid hydration errors
  const [isMounted, setIsMounted] = useState(false)
  
  // Load verification states from localStorage (only on client side to avoid hydration errors)
  const [verificationStates, setVerificationStates] = useState({ 
    aadhaarVerified: false, 
    mobileVerified: false, 
    emailVerified: false 
  })
  
  // Load verification states from localStorage after component mounts (client-side only)
  useEffect(() => {
    setIsMounted(true)
    try {
      const saved = localStorage.getItem('doctorVerificationStates')
      if (saved) {
        const parsed = JSON.parse(saved)
        setVerificationStates(parsed)
      }
    } catch (error) {
      console.error('Error loading verification states:', error)
    }
  }, [])

  // Save verification states to localStorage
  const updateVerificationState = (key: string, value: boolean) => {
    const newStates = { ...verificationStates, [key]: value }
    setVerificationStates(newStates)
    localStorage.setItem('doctorVerificationStates', JSON.stringify(newStates))
  }

  const progress = (currentStep / STEPS.length) * 100

  const onSubmit = async (data: DoctorOnboardingFormData) => {
    try {
      console.log('🚀 Form submitted:', data)
      console.log('📊 Form validation errors:', form.formState.errors)
      console.log('✅ Form is valid:', form.formState.isValid)
      console.log('🔍 Gender value:', data.gender)
      console.log('🔍 Full form data keys:', Object.keys(data))
      
      // Use the new API to complete onboarding with file uploads
      console.log('⏳ Calling completeDoctorOnboardingWithFiles...')
      const result = await completeDoctorOnboardingWithFiles(data)
      console.log('📥 API call completed. Result:', result)
      
      if (result.success) {
        console.log('✅ Onboarding successful!')
        toast('Doctor onboarding completed successfully!', 'success')
        // Clear saved data after successful submission
        localStorage.removeItem('doctorOnboardingData')
        localStorage.removeItem('doctorVerificationStates')
        router.push('/doctor/dashboard')
      } else {
        console.error('❌ Onboarding error:', result.error)
        toast(`Failed to complete onboarding: ${result.error}`, 'error')
      }
      
    } catch (error) {
      console.error('❌ Onboarding exception:', error)
      console.error('❌ Error stack:', (error as Error)?.stack)
      toast(`Failed to complete onboarding: ${(error as Error)?.message || 'Unknown error'}`, 'error')
    }
  }

  const saveCurrentStep = async () => {
    try {
      // Trigger validation for current step fields
      const stepFields = getStepFields(currentStep)
      const isValid = await form.trigger(stepFields as any)
      
      if (isValid) {
        // Save to localStorage as backup (excluding File objects which can't be serialized)
        const formData = form.getValues()
        const serializableData = { ...formData }
        
        // Convert File objects to metadata for storage
        if (serializableData.photo && Array.isArray(serializableData.photo) && serializableData.photo.length > 0) {
          serializableData.photo = serializableData.photo.map((file: File) => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          }))
        }
        if (serializableData.aadhaarDocument && Array.isArray(serializableData.aadhaarDocument) && serializableData.aadhaarDocument.length > 0) {
          serializableData.aadhaarDocument = serializableData.aadhaarDocument.map((file: File) => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          }))
        }
        
        localStorage.setItem('doctorOnboardingData', JSON.stringify(serializableData))
        toast('Step saved successfully!', 'success')
      } else {
        toast('Please fix errors before saving', 'error')
      }
    } catch (error) {
      console.error('Error saving step:', error)
      toast('Failed to save step', 'error')
    }
  }

  const getStepFields = (step: number): string[] => {
    const stepFieldsMap: Record<number, string[]> = {
      1: ['fullName', 'gender', 'dateOfBirth', 'age', 'mobileNumber', 'email', 'addressLine1', 'city', 'state', 'pincode', 'country', 'photo', 'languages'],
      2: ['medicalCouncil', 'registrationNumber', 'registrationYear', 'registrationCertificate', 'primarySpecialty'],
      3: ['qualifications', 'highestQualification'],
      4: ['postMBBSExperience', 'currentPrimaryHospital'],
      5: ['consultationModes', 'opdSchedule', 'consultationFee'],
      6: ['pan', 'nameOnPan', 'bankAccountHolder', 'accountNumber', 'ifsc', 'bankName'],
      7: ['termsConsent', 'phiConsent'],
      8: ['shortBio', 'servicesOffered'],
      9: ['preferredDisplayName', 'username', 'twoFactorMethod']
    }
    return stepFieldsMap[step] || []
  }

  const nextStep = async () => {
    // Validation temporarily disabled for review
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToStep = (stepNumber: number) => {
    setCurrentStep(stepNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2">REKUVER</h1>
          <p className="text-muted-foreground">Doctor Onboarding</p>
        </div>

        {/* Debug Panel - Remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-800 mb-2">Debug Information</h3>
            <div className="text-sm text-yellow-700">
              <p><strong>Current Step:</strong> {currentStep} of {STEPS.length}</p>
              <p><strong>Form Valid:</strong> {form.formState.isValid ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Validation Errors:</strong> {Object.keys(form.formState.errors).length}</p>
              <p><strong>Form Dirty:</strong> {form.formState.isDirty ? '✅ Yes' : '❌ No'}</p>
              <p><strong>Form Touched:</strong> {form.formState.isValidating ? '⏳ Validating' : '✅ Complete'}</p>
              
              {/* Manual validation check */}
              <div className="mt-2 space-y-2">
                <button 
                  onClick={() => {
                    const data = form.getValues()
                    const result = doctorOnboardingSchema.safeParse(data)
                    console.log('Manual validation result:', result)
                    if (!result.success) {
                      console.log('Validation errors:', result.error.issues)
                      result.error.issues.forEach(issue => {
                        console.log(`Field: ${issue.path.join('.')}, Error: ${issue.message}`)
                      })
                      alert(`Validation failed! Check console for details. Errors: ${result.error.issues.length}`)
                    } else {
                      alert('✅ Validation passed!')
                    }
                  }}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs mr-2"
                >
                  Check Validation
                </button>
                
                <button 
                  onClick={() => {
                    form.trigger() // Trigger validation
                    setTimeout(() => {
                      console.log('Form errors after trigger:', form.formState.errors)
                      console.log('Form valid after trigger:', form.formState.isValid)
                    }, 100)
                  }}
                  className="px-2 py-1 bg-green-500 text-white rounded text-xs"
                >
                  Trigger Validation
                </button>
              </div>
              
              {Object.keys(form.formState.errors).length > 0 && (
                <div className="mt-2">
                  <p><strong>Error Details:</strong></p>
                  <ul className="list-disc list-inside text-xs">
                    {Object.entries(form.formState.errors).map(([field, error]) => {
                      const errorMessage = typeof error === 'object' && error && 'message' in error 
                        ? (error as any).message 
                        : String(error)
                      return <li key={field}>{field}: {errorMessage}</li>
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm">Step {currentStep} of {STEPS.length}</span>
            <span className="text-sm">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => goToStep(step.id)}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-all hover:scale-105 cursor-pointer ${
                  step.id === currentStep
                    ? 'bg-primary text-primary-foreground'
                    : step.id < currentStep
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {step.id < currentStep && <CheckCircle2 className="w-3 h-3" />}
                <span>{step.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
            <CardDescription>{STEPS[currentStep - 1].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {currentStep === 1 && <Step1 form={form} verificationStates={isMounted ? verificationStates : { aadhaarVerified: false, mobileVerified: false, emailVerified: false }} updateVerificationState={updateVerificationState} />}
                {currentStep === 2 && <Step2 form={form} />}
                {currentStep === 3 && <Step3 form={form} />}
                {currentStep === 4 && <Step4 form={form} />}
                {currentStep === 5 && <Step5 form={form} />}
                {currentStep === 6 && <Step6 form={form} />}
                {currentStep === 7 && <Step7 form={form} />}
                {currentStep === 8 && <Step8 form={form} />}
                {currentStep === 9 && <Step9Verification form={form} />}

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                  >
                    Previous
                  </Button>
                  
                  <div className="flex gap-3">
                    {currentStep < STEPS.length ? (
                      <>
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={saveCurrentStep}
                        >
                          Save
                        </Button>
                        <Button type="button" onClick={nextStep}>
                          Next
                        </Button>
                      </>
                    ) : (
                      <Button 
                        type="submit" 
                        disabled={!form.formState.isValid}
                        className={!form.formState.isValid ? 'opacity-50 cursor-not-allowed' : ''}
                      >
                        {!form.formState.isValid ? 'Fix Errors to Submit' : 'Submit Application'}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Step 1: Identity & Contact - Matching Exact Design
function Step1({ form, verificationStates, updateVerificationState }: { 
  form: any
  verificationStates?: { aadhaarVerified: boolean; mobileVerified: boolean; emailVerified: boolean }
  updateVerificationState?: (key: string, value: boolean) => void
}) {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFileName, setPhotoFileName] = useState<string | null>(null)
  const aadhaarVerified = verificationStates?.aadhaarVerified || false
  const mobileVerified = verificationStates?.mobileVerified || false
  const emailVerified = verificationStates?.emailVerified || false
  const [sameAsPresentAddress, setSameAsPresentAddress] = useState(false)
  const [otherLanguage, setOtherLanguage] = useState('')
  const [aadhaarPreview, setAadhaarPreview] = useState<string | null>(null)
  const [showOtpModal, setShowOtpModal] = useState(false)
  const [otpValue, setOtpValue] = useState('')
  const [aadhaarFileName, setAadhaarFileName] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const aadhaarFileRef = useRef<HTMLInputElement>(null)

  // Restore file previews from form state when component mounts
  useEffect(() => {
    const photo = form.getValues('photo')
    if (photo && Array.isArray(photo) && photo.length > 0) {
      const file = photo[0]
      if (file instanceof File) {
        setPhotoFileName(file.name)
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            setPhotoPreview(e.target?.result as string)
          }
          reader.readAsDataURL(file)
        } else if (file.type === 'application/pdf') {
          const reader = new FileReader()
          reader.onload = (e) => {
            setPhotoPreview(e.target?.result as string)
          }
          reader.readAsDataURL(file)
        }
      }
    }

    const aadhaarDoc = form.getValues('aadhaarDocument')
    if (aadhaarDoc && Array.isArray(aadhaarDoc) && aadhaarDoc.length > 0) {
      const file = aadhaarDoc[0]
      if (file instanceof File) {
        setAadhaarFileName(file.name)
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            setAadhaarPreview(e.target?.result as string)
          }
          reader.readAsDataURL(file)
        }
      }
    }
  }, [form])

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth: Date) => {
    if (!dateOfBirth) return 0
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  // Handle date of birth change
  const handleDateOfBirthChange = (value: Date | undefined) => {
    form.setValue('dateOfBirth', value)
    if (value) {
      const age = calculateAge(value)
      form.setValue('age', age)
    }
  }

  // Handle photo upload
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
      if (!allowedTypes.includes(file.type)) {
        toast('Please select a valid image (.jpg, .jpeg, .png) or PDF file', 'error')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast('File size must be less than 5MB', 'error')
        return
      }
      
      // Store filename
      setPhotoFileName(file.name)
      
      // Create preview
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          setPhotoPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      } else if (file.type === 'application/pdf') {
        // For PDF files, create a data URL for preview
        const reader = new FileReader()
        reader.onload = (e) => {
          setPhotoPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      }
      
      // Store as array to match FileUpload component format
      form.setValue('photo', [file])
    }
  }

  // Handle Aadhaar verification
  const handleAadhaarVerification = () => {
    const aadhaarNumber = form.getValues('aadhaarNumber')
    if (!aadhaarNumber || aadhaarNumber.length !== 12) {
      toast('Please enter a valid 12-digit Aadhaar number', 'error')
      return
    }
    
    // Show OTP modal
    setShowOtpModal(true)
  }

  // Handle OTP verification
  const handleOtpVerification = () => {
    if (!otpValue || otpValue.length !== 6) {
      toast('Please enter a valid 6-digit OTP', 'error')
      return
    }
    
    // Simulate OTP verification
    toast('Aadhaar verified successfully ✅', 'success')
    updateVerificationState?.('aadhaarVerified', true)
    setShowOtpModal(false)
    setOtpValue('')
  }

  // Close OTP modal
  const closeOtpModal = () => {
    setShowOtpModal(false)
    setOtpValue('')
  }

  // Handle mobile verification
  const handleMobileVerification = () => {
    const mobileNumber = form.getValues('mobileNumber')
    if (!mobileNumber || mobileNumber.length !== 10) {
      toast('Please enter a valid 10-digit mobile number', 'error')
      return
    }
    
    toast('Mobile verification feature will be implemented soon', 'info')
    updateVerificationState?.('mobileVerified', true)
  }

  // Handle email verification
  const handleEmailVerification = () => {
    const email = form.getValues('email')
    if (!email || !email.includes('@')) {
      toast('Please enter a valid email address', 'error')
      return
    }
    
    toast('Email verification feature will be implemented soon', 'info')
    updateVerificationState?.('emailVerified', true)
  }

  // Handle Aadhaar file upload
  const handleAadhaarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        toast('Please select a valid image or PDF file', 'error')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast('File size must be less than 5MB', 'error')
        return
      }
      
      // Store filename
      setAadhaarFileName(file.name)
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          setAadhaarPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      }
      
      // Store as array to match FileUpload component format
      form.setValue('aadhaarDocument', [file])
    }
  }

  // Handle "Same as Present Address" checkbox
  const handleSameAsPresentAddress = (checked: boolean) => {
    setSameAsPresentAddress(checked)
    if (checked) {
      const presentAddress = form.getValues('addressLine1')
      const city = form.getValues('city')
      const state = form.getValues('state')
      const pincode = form.getValues('pincode')
      const country = form.getValues('country')
      
      form.setValue('permanentAddress', presentAddress)
      form.setValue('permanentCity', city)
      form.setValue('permanentState', state)
      form.setValue('permanentPincode', pincode)
      form.setValue('permanentCountry', country)
    }
  }

  // Handle "Other" language selection
  const handleOtherLanguageToggle = (checked: boolean) => {
    if (checked) {
      const currentLanguages = form.getValues('languages') || []
      if (!currentLanguages.includes('Other')) {
        form.setValue('languages', [...currentLanguages, 'Other'])
      }
    } else {
      const currentLanguages = form.getValues('languages') || []
      form.setValue('languages', currentLanguages.filter((lang: string) => lang !== 'Other'))
      setOtherLanguage('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Identity & Photo Section */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Full Name */}
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Full Name *
                </FormLabel>
                <FormDescription className="text-xs text-gray-500">
                  As per medical registration
                </FormDescription>
                <FormControl>
                  <Input 
                    placeholder="Dr. John Doe" 
                    {...field} 
                    className="mt-1 h-11"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Recent Photo */}
          <div className="space-y-2">
            <FormLabel className="text-sm font-medium text-gray-700">
              Recent Photo *
            </FormLabel>
            <FormDescription className="text-xs text-gray-500">
              Professional Photo (.jpg, .jpeg, .png, .pdf)
            </FormDescription>
            <div className="mt-1 flex flex-col sm:flex-row items-start gap-6">
              {/* Upload Button */}
              <div className="flex-shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-11 px-6 text-sm"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload Photo
                </Button>
              </div>
              
              {/* Photo Preview Box */}
              {photoPreview && (
                <div className="flex-shrink-0">
                  <div className="w-[200px] h-[200px] border-2 border-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-200">
                    {photoPreview.startsWith('data:image/') ? (
                      <img 
                        src={photoPreview} 
                        alt="Profile preview" 
                        className="w-full h-full object-cover"
                      />
                    ) : photoPreview.startsWith('data:application/pdf') ? (
                      <div className="w-full h-full bg-red-50 flex flex-col items-center justify-center">
                        <svg className="w-16 h-16 text-red-500 mb-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm text-red-600 font-semibold">PDF Document</span>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {/* File Name */}
                  <p className="text-sm text-gray-600 mt-2 font-medium truncate max-w-[200px]">
                    {photoFileName || 'profile.jpg'}
                  </p>
                  {/* Change/Remove Links */}
                  <div className="flex gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoPreview(null)
                        setPhotoFileName(null)
                        form.setValue('photo', [])
                      }}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information Section */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gender */}
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Gender *
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="mt-1 h-11">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Date of Birth */}
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-sm font-medium text-gray-700">
                  Date of Birth *
                </FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className="w-full justify-start mt-1 h-11"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={handleDateOfBirthChange}
                      disabled={(date) => date > new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Age */}
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Age
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    readOnly
                    placeholder="Auto-calculated"
                    className="mt-1 bg-gray-50 h-11"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Contact Information Section */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mobile Number */}
          <FormField
            control={form.control}
            name="mobileNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Mobile Number *
                </FormLabel>
                <FormDescription className="text-xs text-gray-500">
                  10 digits, will be used for OTP/2FA
                </FormDescription>
                <div className="mt-1 flex gap-2">
                  <FormControl>
                    <Input 
                      placeholder="9876543210" 
                      {...field} 
                      className="flex-1 h-11"
                    />
                  </FormControl>
                  <Button
                    type="button"
                    variant={mobileVerified ? "default" : "outline"}
                    onClick={handleMobileVerification}
                    disabled={mobileVerified}
                    className="px-4 h-11"
                  >
                    {mobileVerified ? 'Verified' : 'Verify'}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Email *
                </FormLabel>
                <FormDescription className="text-xs text-gray-500">
                  For login and notifications
                </FormDescription>
                <div className="mt-1 flex gap-2">
                  <FormControl>
                    <Input 
                      type="email" 
                      placeholder="doctor@example.com" 
                      {...field} 
                      className="flex-1 h-11"
                    />
                  </FormControl>
                  <Button
                    type="button"
                    variant={emailVerified ? "default" : "outline"}
                    onClick={handleEmailVerification}
                    disabled={emailVerified}
                    className="px-4 h-11"
                  >
                    {emailVerified ? 'Verified' : 'Verify'}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Present Address Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">Present Address *</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="addressLine1"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-sm font-medium text-gray-700">
                  Address Line 1
                </FormLabel>
                <FormControl>
                  <Input placeholder="Street address" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">City</FormLabel>
                <FormControl>
                  <Input placeholder="City" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">State</FormLabel>
                <FormControl>
                  <Input placeholder="State" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="pincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Pincode</FormLabel>
                <FormControl>
                  <Input placeholder="400001" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Country</FormLabel>
                <FormControl>
                  <Input placeholder="India" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Permanent Address Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">Permanent Address *</h3>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="same-as-present"
              checked={sameAsPresentAddress}
              onCheckedChange={handleSameAsPresentAddress}
            />
            <Label htmlFor="same-as-present" className="text-sm">
              Same as Present Address
            </Label>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="permanentAddress"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-sm font-medium text-gray-700">
                  Address Line 1
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Street address" 
                    {...field} 
                    className="mt-1"
                    disabled={sameAsPresentAddress}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="permanentCity"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">City</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="City" 
                    {...field} 
                    className="mt-1"
                    disabled={sameAsPresentAddress}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="permanentState"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">State</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="State" 
                    {...field} 
                    className="mt-1"
                    disabled={sameAsPresentAddress}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="permanentPincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Pincode</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="400001" 
                    {...field} 
                    className="mt-1"
                    disabled={sameAsPresentAddress}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="permanentCountry"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Country</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="India" 
                    {...field} 
                    className="mt-1"
                    disabled={sameAsPresentAddress}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Current Practice Address Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">Current Practice Address *</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="practiceAddress"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-sm font-medium text-gray-700">
                  Address Line 1
                </FormLabel>
                <FormControl>
                  <Input placeholder="Street address" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="practiceCity"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">City</FormLabel>
                <FormControl>
                  <Input placeholder="City" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="practiceState"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">State</FormLabel>
                <FormControl>
                  <Input placeholder="State" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="practicePincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Pincode</FormLabel>
                <FormControl>
                  <Input placeholder="400001" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="practiceCountry"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Country</FormLabel>
                <FormControl>
                  <Input placeholder="India" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Aadhaar Section */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Aadhar (Address Proof) *</h3>
          <p className="text-sm text-gray-600 mt-1">Aadhaar must be 12 digits</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Aadhaar Number */}
          <div className="lg:col-span-1">
            <FormField
              control={form.control}
              name="aadhaarNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Aadhaar Number
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="XXXX XXXX XXXX" 
                      {...field} 
                      maxLength={12}
                      className="mt-1"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          {/* Verify Button */}
          <div className="lg:col-span-1">
            <FormLabel className="text-sm font-medium text-gray-700">
              Verify
            </FormLabel>
              <Button
                type="button"
                variant={aadhaarVerified ? "default" : "outline"}
                onClick={handleAadhaarVerification}
                disabled={aadhaarVerified}
                className="w-full mt-1 h-9 px-4"
              >
              {aadhaarVerified ? 'Verified' : 'Verify'}
            </Button>
          </div>
          
          {/* Upload Aadhaar */}
          <div className="lg:col-span-1">
            <FormLabel className="text-sm font-medium text-gray-700">
              Upload Aadhaar (Address Proof)
            </FormLabel>
            <div className="mt-1 flex flex-col sm:flex-row items-start gap-4">
              <div className="flex-1">
                <input
                  ref={aadhaarFileRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleAadhaarUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => aadhaarFileRef.current?.click()}
                  className="w-full justify-start h-9 px-4"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload Aadhaar
                </Button>
                {aadhaarFileName && (
                  <p className="text-xs text-gray-500 mt-1 truncate">{aadhaarFileName}</p>
                )}
              </div>
              {aadhaarPreview && (
                <div className="relative">
                  <div className="w-[150px] h-[150px] border rounded-lg overflow-hidden">
                    <img 
                      src={aadhaarPreview} 
                      alt="Aadhaar preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAadhaarPreview(null)
                      setAadhaarFileName(null)
                      form.setValue('aadhaarDocument', [])
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Languages Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">Languages *</h3>
        <FormDescription className="text-sm text-gray-600">
          Select all languages you speak
        </FormDescription>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {LANGUAGES.map((language) => (
            <FormField
              key={language}
              control={form.control}
              name="languages"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value?.includes(language)}
                      onCheckedChange={(checked) => {
                        const value = field.value || []
                        if (checked) {
                          field.onChange([...value, language])
                        } else {
                          field.onChange(value.filter((v: string) => v !== language))
                        }
                      }}
                    />
                  </FormControl>
                  <FormLabel className="cursor-pointer text-sm">{language}</FormLabel>
                </FormItem>
              )}
            />
          ))}
          
          {/* Other Language Option */}
          <FormField
            control={form.control}
            name="languages"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value?.includes('Other')}
                    onCheckedChange={handleOtherLanguageToggle}
                  />
                </FormControl>
                <FormLabel className="cursor-pointer text-sm">Other</FormLabel>
              </FormItem>
            )}
          />
        </div>
        
        {/* Other Language Text Input */}
        {form.watch('languages')?.includes('Other') && (
          <div className="mt-4">
            <FormLabel className="text-sm font-medium text-gray-700">
              Specify Other Language
            </FormLabel>
            <Input
              placeholder="Enter language name"
              value={otherLanguage}
              onChange={(e) => setOtherLanguage(e.target.value)}
              className="mt-1"
            />
          </div>
        )}
        
        <FormMessage />
      </div>

      {/* Emergency Contact Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">Emergency Contact *</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="emergencyContactName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Name</FormLabel>
                <FormControl>
                  <Input placeholder="Contact name" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="emergencyContactRelation"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Relation</FormLabel>
                <FormControl>
                  <Input placeholder="Spouse, Parent, etc." {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="emergencyContactPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Phone</FormLabel>
                <FormControl>
                  <Input placeholder="10 digit mobile number" {...field} className="mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Enter OTP sent to your registered mobile number
            </h3>
            <div className="space-y-4">
              <Input
                placeholder="Enter 6-digit OTP"
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="text-center text-lg tracking-widest"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleOtpVerification}
                  className="flex-1"
                  disabled={otpValue.length !== 6}
                >
                  Verify OTP
                </Button>
                <Button
                  onClick={closeOtpModal}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Step 2: Medical Registration
function Step2({ form }: { form: any }) {
  const [openSpecialty, setOpenSpecialty] = useState(false)
  const [openSubspecialty, setOpenSubspecialty] = useState(false)
  
  const primarySpecialty = useWatch({ control: form.control, name: 'primarySpecialty' })
  const subspecialties = useWatch({ control: form.control, name: 'subspecialties' }) || []
  const availableSubspecialties = primarySpecialty ? SPECIALTY_MAP[primarySpecialty] || [] : []

  const specialties = Object.keys(SPECIALTY_MAP).sort()

  // Use useEffect to handle subspecialty cleanup when primary specialty changes
  // This avoids setState during render
  useEffect(() => {
    // Get current subspecialties from form state, not from watched value to avoid dependency issues
    const currentSubspecialties = form.getValues('subspecialties') || []
    
    if (primarySpecialty && currentSubspecialties.length > 0) {
      const newAvailableSubspecialties = SPECIALTY_MAP[primarySpecialty] || []
      const validSubspecialties = currentSubspecialties.filter((sub: string) => 
        newAvailableSubspecialties.includes(sub)
      )
      
      if (validSubspecialties.length !== currentSubspecialties.length) {
        // Use setTimeout to defer the update to avoid setState during render
        setTimeout(() => {
          form.setValue('subspecialties', validSubspecialties, { shouldValidate: false })
        }, 0)
      }
    } else if (!primarySpecialty && currentSubspecialties.length > 0) {
      setTimeout(() => {
        form.setValue('subspecialties', [], { shouldValidate: false })
      }, 0)
    }
  }, [primarySpecialty, form]) // Only depend on primarySpecialty, not subspecialties to avoid loops

  return (
    <div className="space-y-6">
      {/* Medical Council */}
      <FormField
        control={form.control}
        name="medicalCouncil"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-gray-700">
              National/State Medical Council *
            </FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger className="mt-1 h-11">
                  <SelectValue placeholder="Select council" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {MEDICAL_COUNCILS.map((council) => (
                  <SelectItem key={council} value={council}>
                    {council}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Registration Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Registration Number */}
        <FormField
          control={form.control}
          name="registrationNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Registration Number *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="MH-12345" 
                  {...field} 
                  className="mt-1 h-11"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Registration Year */}
        <FormField
          control={form.control}
          name="registrationYear"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Registration Year *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="2020" 
                  {...field} 
                  className="mt-1 h-11"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Validity */}
        <FormField
          control={form.control}
          name="validity"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Validity (MM-YYYY) *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="12-2025" 
                  {...field} 
                  className="mt-1 h-11"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Registration Certificate Upload */}
      <FormField
        control={form.control}
        name="registrationCertificate"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-gray-700">
              Registration Certificate *
            </FormLabel>
            <FormDescription className="text-xs text-gray-500">
              Good Standing/Registration Certificate (PDF/JPG)
            </FormDescription>
            <FormControl>
              <FileUpload
                value={field.value}
                onChange={field.onChange}
                label="Upload Certificate"
                multiple
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Primary Specialty */}
      <FormField
        control={form.control}
        name="primarySpecialty"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-gray-700">
              Primary Specialty *
            </FormLabel>
            <Popover open={openSpecialty} onOpenChange={setOpenSpecialty}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between mt-1 h-11",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value || "Select specialty"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search specialty..." />
                  <CommandList>
                    <CommandEmpty>No specialty found.</CommandEmpty>
                    <CommandGroup>
                      {specialties.map((specialty) => (
                        <CommandItem
                          key={specialty}
                          value={specialty}
                          onSelect={() => {
                            field.onChange(specialty)
                            setOpenSpecialty(false)
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              specialty === field.value ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {specialty}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Super Specialty */}
      {primarySpecialty && availableSubspecialties.length > 0 && (
        <FormField
          control={form.control}
          name="subspecialties"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Super Specialty
              </FormLabel>
              <FormDescription className="text-xs text-gray-500">
                Select your super specialty
              </FormDescription>
              <Popover open={openSubspecialty} onOpenChange={setOpenSubspecialty}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between mt-1 h-11"
                    >
                      {subspecialties.length > 0
                        ? `${subspecialties.length} selected`
                        : "Select super specialty"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search super specialty..." />
                    <CommandList>
                      <CommandEmpty>No super specialty found.</CommandEmpty>
                      <CommandGroup>
                        {availableSubspecialties.map((subspecialty) => {
                          const isSelected = subspecialties.includes(subspecialty)
                          return (
                            <CommandItem
                              key={subspecialty}
                              value={subspecialty}
                              onSelect={() => {
                                const newValue = isSelected
                                  ? subspecialties.filter((s: string) => s !== subspecialty)
                                  : [...subspecialties, subspecialty]
                                field.onChange(newValue)
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  isSelected ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {subspecialty}
                            </CommandItem>
                          )
                        })}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {subspecialties.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {subspecialties.map((sub: string) => (
                    <div
                      key={sub}
                      className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm flex items-center gap-1"
                    >
                      {sub}
                      <button
                        type="button"
                        onClick={() => {
                          field.onChange(subspecialties.filter((s: string) => s !== sub))
                        }}
                        className="hover:text-destructive"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  )
  }

// Step 3: Education Profile
function Step3({ form }: { form: any }) {
  const qualifications = useWatch({ control: form.control, name: 'qualifications' }) || []
  const highestQualification = useWatch({ control: form.control, name: 'highestQualification' })

  const addQualification = () => {
    const newQualifications = [
      ...qualifications,
      {
        degree: '',
        college: '',
        university: '',
        year: '',
        certificate: [],
      }
    ]
    setTimeout(() => {
      form.setValue('qualifications', newQualifications)
      form.trigger('qualifications')
    }, 0)
  }

  const removeQualification = (index: number) => {
    if (qualifications.length > 1) {
      const newQualifications = qualifications.filter((_: any, i: number) => i !== index)
      setTimeout(() => {
        form.setValue('qualifications', newQualifications)
        form.trigger('qualifications')
      }, 0)
    }
  }

  return (
    <div className="space-y-6">
      {/* Highest Qualification */}
      <FormField
        control={form.control}
        name="highestQualification"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-gray-700">
              Highest Qualification *
            </FormLabel>
            <FormDescription className="text-xs text-gray-500">
              Select your highest medical qualification
            </FormDescription>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger className="mt-1 h-11">
                  <SelectValue placeholder="Select qualification" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {QUALIFICATIONS.map((qual) => (
                  <SelectItem key={qual} value={qual}>
                    {qual}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Other Highest Qualification */}
      {highestQualification === 'Other - Please specify' && (
        <FormField
          control={form.control}
          name="otherHighestQualification"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Please specify your highest qualification *
              </FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter your qualification" 
                  {...field} 
                  className="mt-1 h-11"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Qualifications Section */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <FormLabel className="text-sm font-medium text-gray-700">
              Qualifications *
            </FormLabel>
            <Button
              type="button"
              onClick={addQualification}
              variant="outline"
              size="sm"
              className="h-8"
            >
              + Add Qualification
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Add your qualifications in order: MBBS → PG (MD/MS) → Superspecialty (DM/MCh) → Additional Certifications
          </p>
        </div>

        {qualifications.map((qual: any, index: number) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">
                {index === 0 ? 'Medical Degree (MBBS/MBBS Equivalent)' : 
                 index === 1 ? 'Postgraduate Degree (MD/MS/MCh/etc)' : 
                 index === 2 ? 'Superspecialty/DM/MCh' : 
                 `Additional Qualification ${index + 1}`}
              </h4>
              {qualifications.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeQualification(index)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-red-600 hover:text-red-800"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Degree */}
              <FormField
                control={form.control}
                name={`qualifications.${index}.degree`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Degree *
                    </FormLabel>
                    <Select 
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="mt-1 h-11">
                          <SelectValue placeholder="Select degree" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MEDICAL_DEGREES.map((degree) => (
                          <SelectItem key={degree} value={degree}>
                            {degree}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* College/Institution */}
              <FormField
                control={form.control}
                name={`qualifications.${index}.college`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      College / Institution *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., ABC Medical College" 
                        {...field}
                        className="mt-1 h-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* University/Board */}
              <FormField
                control={form.control}
                name={`qualifications.${index}.university`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      University / Board *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., XYZ University" 
                        {...field}
                        className="mt-1 h-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Year of Completion */}
              <FormField
                control={form.control}
                name={`qualifications.${index}.year`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Year of Completion *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 2018" 
                        {...field}
                        className="mt-1 h-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Upload Certificate */}
            <FormField
              control={form.control}
              name={`qualifications.${index}.certificate`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Upload Certificate *
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      value={field.value}
                      onChange={field.onChange}
                      label="Upload Certificate"
                      multiple={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Step 4: Professional Experience & Privileges
function Step4({ form }: { form: any }) {
  const affiliations = useWatch({ control: form.control, name: 'otherAffiliations' }) || []

  const addAffiliation = () => {
    setTimeout(() => {
      form.setValue('otherAffiliations', [
        ...affiliations,
        { name: '', roleType: '', roleDesignation: '', clinicalPrivilege: '', privilegeValidTo: '' },
      ])
      form.trigger('otherAffiliations')
    }, 0)
  }

  const removeAffiliation = (index: number) => {
    setTimeout(() => {
      form.setValue(
        'otherAffiliations',
        affiliations.filter((_: any, i: number) => i !== index)
      )
      form.trigger('otherAffiliations')
    }, 0)
  }

  return (
    <div className="space-y-6">
      {/* Experience Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Experience Summary</CardTitle>
          <CardDescription>Enter your years of experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="postMBBSExperience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Post-MBBS Experience *</FormLabel>
                <FormControl>
                  <Input type="number" min="0" placeholder="e.g., 10" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="postPGExperience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Post-PG Experience</FormLabel>
                <FormDescription>Leave blank if not applicable</FormDescription>
                <FormControl>
                  <Input type="number" min="0" placeholder="e.g., 5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="postSuperSpecialtyExperience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Post-Super-specialty Experience</FormLabel>
                <FormDescription>Leave blank if not applicable</FormDescription>
                <FormControl>
                  <Input type="number" min="0" placeholder="e.g., 3" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      {/* Primary Hospital/Clinic Card */}
      <Card>
        <CardHeader>
          <CardTitle>Primary Hospital / Clinic</CardTitle>
          <CardDescription>Where do you primarily practice?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm mb-2 block">Hospital / Clinic Name *</label>
            <Input
              placeholder="e.g., ABC Medical Center"
              value={form.watch('currentPrimaryHospital')?.name || ''}
              onChange={(e) => {
                const current = form.watch('currentPrimaryHospital') || {}
                form.setValue('currentPrimaryHospital', { ...current, name: e.target.value })
              }}
            />
          </div>

          <div>
            <label className="text-sm mb-2 block">Role Type *</label>
            <Select
              value={form.watch('currentPrimaryHospital')?.roleType || ''}
              onValueChange={(value) => {
                const current = form.watch('currentPrimaryHospital') || {}
                form.setValue('currentPrimaryHospital', { ...current, roleType: value })
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role type" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm mb-2 block">Role / Designation *</label>
            <Input
              placeholder="e.g., Consultant Cardiologist, Senior Surgeon"
              value={form.watch('currentPrimaryHospital')?.roleDesignation || ''}
              onChange={(e) => {
                const current = form.watch('currentPrimaryHospital') || {}
                form.setValue('currentPrimaryHospital', { ...current, roleDesignation: e.target.value })
              }}
            />
          </div>

          <div>
            <label className="text-sm mb-2 block">Clinical Privilege (Optional)</label>
            <FormDescription className="mb-2">E.g., OPD, IP, ICU, OT, Day-care</FormDescription>
            <Input
              placeholder="Enter privilege type"
              value={form.watch('currentPrimaryHospital')?.clinicalPrivilege || ''}
              onChange={(e) => {
                const current = form.watch('currentPrimaryHospital') || {}
                form.setValue('currentPrimaryHospital', { ...current, clinicalPrivilege: e.target.value })
              }}
            />
          </div>

          <div>
            <label className="text-sm mb-2 block">Privilege Valid To (Optional)</label>
            <Input
              type="date"
              value={form.watch('currentPrimaryHospital')?.privilegeValidTo || ''}
              onChange={(e) => {
                const current = form.watch('currentPrimaryHospital') || {}
                form.setValue('currentPrimaryHospital', { ...current, privilegeValidTo: e.target.value })
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Other Affiliations Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Other Affiliations</CardTitle>
              <CardDescription className="mt-1">
                Add details of other hospitals or clinics where you practice or consult
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addAffiliation}>
              <Plus className="w-4 h-4 mr-2" />
              Add Affiliation
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {affiliations.length === 0 && (
            <div className="text-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
              <p className="text-muted-foreground text-sm">
                No affiliations added yet. Click "Add Affiliation" to start.
              </p>
            </div>
          )}

          {affiliations.map((affiliation: any, index: number) => (
            <Card key={index} className="mb-4">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium">Affiliation {index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAffiliation(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                  
                <div>
                  <label className="text-sm mb-2 block">Hospital / Clinic Name *</label>
                  <Input
                    placeholder="Hospital/Clinic name"
                    value={affiliation.name}
                    onChange={(e) => {
                      const updated = [...affiliations]
                      updated[index] = { ...updated[index], name: e.target.value }
                      form.setValue('otherAffiliations', updated)
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm mb-2 block">Role Type *</label>
                  <Select
                    value={affiliation.roleType}
                    onValueChange={(value) => {
                      const updated = [...affiliations]
                      updated[index] = { ...updated[index], roleType: value }
                      form.setValue('otherAffiliations', updated)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role type" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm mb-2 block">Role / Designation *</label>
                  <Input
                    placeholder="e.g., Visiting Consultant, Part-time Surgeon"
                    value={affiliation.roleDesignation}
                    onChange={(e) => {
                      const updated = [...affiliations]
                      updated[index] = { ...updated[index], roleDesignation: e.target.value }
                      form.setValue('otherAffiliations', updated)
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm mb-2 block">Clinical Privilege (Optional)</label>
                  <FormDescription className="mb-2">E.g., OPD, IP, ICU, OT, Day-care</FormDescription>
                  <Input
                    placeholder="Enter privilege type"
                    value={affiliation.clinicalPrivilege || ''}
                    onChange={(e) => {
                      const updated = [...affiliations]
                      updated[index] = { ...updated[index], clinicalPrivilege: e.target.value }
                      form.setValue('otherAffiliations', updated)
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm mb-2 block">Privilege Valid To (Optional)</label>
                  <Input
                    type="date"
                    value={affiliation.privilegeValidTo || ''}
                    onChange={(e) => {
                      const updated = [...affiliations]
                      updated[index] = { ...updated[index], privilegeValidTo: e.target.value }
                      form.setValue('otherAffiliations', updated)
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      {/* Disciplinary Declaration Card */}
      <Card>
        <CardHeader>
          <CardTitle>Medico-Legal / Disciplinary Declarations</CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="disciplinaryDeclaration"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Any past or ongoing medico-legal or disciplinary actions? *</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    className="flex space-x-4"
                  >
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="no" />
                      </FormControl>
                      <FormLabel className="cursor-pointer">No</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="yes" />
                      </FormControl>
                      <FormLabel className="cursor-pointer">Yes</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.watch('disciplinaryDeclaration') === 'yes' && (
            <FormField
              control={form.control}
              name="disciplinaryDetails"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Details</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Please provide brief details..."
                      {...field}
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Step 5: Practice Setup
function Step5({ form }: { form: any }) {
  const opdSchedule = useWatch({ control: form.control, name: 'opdSchedule' }) || []

  const addSchedule = () => {
    setTimeout(() => {
      form.setValue('opdSchedule', [
        ...opdSchedule,
        { day: '', startTime: '', endTime: '' },
      ])
      form.trigger('opdSchedule')
    }, 0)
  }

  const removeSchedule = (index: number) => {
    setTimeout(() => {
      form.setValue(
        'opdSchedule',
        opdSchedule.filter((_: any, i: number) => i !== index)
      )
      form.trigger('opdSchedule')
    }, 0)
  }

  return (
    <div className="space-y-6">
      {/* Consultation Modes */}
      <Card>
        <CardHeader>
          <CardTitle>Consultation Modes</CardTitle>
          <CardDescription>Select all available consultation modes</CardDescription>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="consultationModes"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-4">
                  {['In-person', 'Tele-consult', 'Both'].map((mode) => (
                    <FormField
                      key={mode}
                      control={form.control}
                      name="consultationModes"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(mode)}
                              onCheckedChange={(checked) => {
                                const value = field.value || []
                                if (checked) {
                                  field.onChange([...value, mode])
                                } else {
                                  field.onChange(value.filter((v: string) => v !== mode))
                                }
                              }}
                            />
                          </FormControl>
                          <FormLabel className="cursor-pointer">{mode}</FormLabel>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      {/* OPD Schedule */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>OPD Days & Timings</CardTitle>
              <CardDescription className="mt-1">
                Add your availability schedule
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addSchedule}>
              <Plus className="w-4 h-4 mr-2" />
              Add Schedule
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {opdSchedule.length === 0 && (
            <div className="text-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
              <p className="text-muted-foreground text-sm">
                No schedules added yet. Click "Add Schedule" to start.
              </p>
            </div>
          )}

          {opdSchedule.map((schedule: any, index: number) => (
            <Card key={index} className="mb-4">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium">Schedule {index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSchedule(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                  
                <FormField
                  control={form.control}
                  name={`opdSchedule.${index}.day`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select day" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {DAYS_OF_WEEK.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`opdSchedule.${index}.startTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time *</FormLabel>
                        <FormControl>
                          <Input
                            type="time"
                            placeholder="Start time"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`opdSchedule.${index}.endTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time *</FormLabel>
                        <FormControl>
                          <Input
                            type="time"
                            placeholder="End time"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      {/* Teleconsult Slots */}
      {form.watch('consultationModes')?.includes('Tele-consult') || 
       form.watch('consultationModes')?.includes('Both') ? (
        <Card>
          <CardHeader>
            <CardTitle>Tele-consult Details</CardTitle>
            <CardDescription>Specify your teleconsultation availability</CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="teleconsultSlots"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tele-consult Slots (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="E.g., Mon-Fri 6:00 PM - 8:00 PM"
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      ) : null}

      {/* Consultation Fees */}
      <Card>
        <CardHeader>
          <CardTitle>Consultation Fees</CardTitle>
          <CardDescription>Set your consultation and follow-up fees</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="consultationFee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Consultation Fee (Base) *</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="500" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="followUpFee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Follow-up Fee (Optional)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="300" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="followUpWindow"
            render={({ field }) => (
              <FormItem className="mt-4">
                <FormLabel>Follow-up Window (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="E.g., 7 days, 14 days" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      {/* Cancellation Policy */}
      <Card>
        <CardHeader>
          <CardTitle>Cancellation Policy</CardTitle>
          <CardDescription>Set your cancellation and no-show policy</CardDescription>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="cancellationPolicy"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cancellation/No-show Policy *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select policy" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="full-refund-24h">Full refund if cancelled 24h before</SelectItem>
                    <SelectItem value="50-refund-12h">50% refund if cancelled 12h before</SelectItem>
                    <SelectItem value="no-refund">No refund on cancellation</SelectItem>
                    <SelectItem value="custom">Custom policy</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  )
}

// Step 6: KYC, Tax & Payouts
function Step6({ form }: { form: any }) {
  return (
    <div className="space-y-6">
      {/* Tax Information */}
      <Card>
        <CardHeader>
          <CardTitle>Tax Information</CardTitle>
          <CardDescription>Enter your PAN and GST details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="pan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PAN *</FormLabel>
                <FormDescription>Format: ABCDE1234F</FormDescription>
                <FormControl>
                  <Input placeholder="ABCDE1234F" {...field} style={{ textTransform: 'uppercase' }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="nameOnPan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name on PAN *</FormLabel>
                <FormControl>
                  <Input placeholder="As per PAN card" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="gstin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>GSTIN (Optional)</FormLabel>
                <FormDescription>If registered for GST</FormDescription>
                <FormControl>
                  <Input placeholder="22AAAAA0000A1Z5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      {/* Bank Account Details */}
      <Card>
        <CardHeader>
          <CardTitle>Bank Account Details</CardTitle>
          <CardDescription>For payouts and transactions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="bankAccountHolder"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Holder Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Account holder name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Number *</FormLabel>
                <FormControl>
                  <Input placeholder="Account number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ifsc"
            render={({ field }) => (
              <FormItem>
                <FormLabel>IFSC Code *</FormLabel>
                <FormDescription>Format: ABCD0123456</FormDescription>
                <FormControl>
                  <Input placeholder="SBIN0001234" {...field} style={{ textTransform: 'uppercase' }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="bankName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Bank name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bankBranch"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch *</FormLabel>
                  <FormControl>
                    <Input placeholder="Branch name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
              
          <FormField
            control={form.control}
            name="cancelledCheque"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cancelled Cheque/Passbook *</FormLabel>
                <FormControl>
                  <FileUpload
                    value={field.value}
                    onChange={field.onChange}
                    label="Upload Cancelled Cheque"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      {/* UPI Details */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>Additional payment options</CardDescription>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="upiId"
            render={({ field }) => (
              <FormItem>
            <FormLabel>UPI ID (Optional)</FormLabel>
            <FormDescription>For payouts if supported</FormDescription>
                <FormControl>
                  <Input placeholder="doctor@upi" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  )
}

// Step 7: Compliance & Consent
function Step7({ form }: { form: any }) {
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="termsConsent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="cursor-pointer">
                Platform Terms & Privacy *
              </FormLabel>
              <FormDescription>
                I consent to the platform terms and privacy policy
              </FormDescription>
              <FormMessage />
              </div>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="telemedicineConsent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="cursor-pointer">
                Telemedicine Guidelines (if applicable)
              </FormLabel>
              <FormDescription>
                I consent to follow telemedicine guidelines
              </FormDescription>
              <FormMessage />
              </div>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="phiConsent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="cursor-pointer">
                PHI/EMR Handling Acknowledgement *
              </FormLabel>
              <FormDescription>
                I acknowledge responsibility for handling patient health information and electronic medical records in compliance with applicable regulations
              </FormDescription>
              <FormMessage />
              </div>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="marketingConsent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="cursor-pointer">
                Marketing/Profile Display Consent (Optional)
              </FormLabel>
              <FormDescription>
                I consent to display my profile publicly and receive marketing communications
              </FormDescription>
              <FormMessage />
              </div>
          </FormItem>
        )}
      />
    </div>
  )
}

// Step 8: Public Profile
function Step8({ form }: { form: any }) {
  const shortBio = form.watch('shortBio') || ''
  
  return (
    <div className="space-y-6">
      {/* Biography */}
      <Card>
        <CardHeader>
          <CardTitle>Professional Biography</CardTitle>
          <CardDescription>Tell patients about yourself and your practice</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
      <FormField
        control={form.control}
        name="shortBio"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Short Bio *</FormLabel>
            <FormDescription>
              100-250 characters ({shortBio.length}/250)
            </FormDescription>
            <FormControl>
              <Textarea
                placeholder="Brief introduction for patients..."
                {...field}
                  rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="detailedBio"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Detailed Bio (Optional)</FormLabel>
            <FormDescription>Skills, interests, approach to patient care</FormDescription>
            <FormControl>
              <Textarea
                placeholder="Detailed information about your practice..."
                {...field}
                rows={5}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
          <CardDescription>Services, awards, and social links</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="servicesOffered"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Services Offered *</FormLabel>
                <FormDescription>Bullet points of services</FormDescription>
                <FormControl>
                  <Textarea
                    placeholder="• General consultation&#10;• Preventive care&#10;• Chronic disease management"
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="educationAwards"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Education & Awards (Optional)</FormLabel>
                <FormDescription>Bullet points</FormDescription>
                <FormControl>
                  <Textarea
                    placeholder="• MBBS, ABC Medical College, 2010&#10;• MD Cardiology, XYZ Hospital, 2013&#10;• Best Doctor Award, 2020"
                    {...field}
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="socialLinks"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Social/Website Links (Optional)</FormLabel>
                <FormDescription>Professional website or social profiles</FormDescription>
                <FormControl>
                  <Textarea
                    placeholder="https://www.example.com&#10;https://linkedin.com/in/example"
                    {...field}
                    rows={3}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  )
}

// Step 9: Platform Access & Verification
function Step9Verification({ form }: { form: any }) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="preferredDisplayName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Preferred Display Name *</FormLabel>
            <FormDescription>How you want to be addressed on the platform</FormDescription>
            <FormControl>
              <Input placeholder="Dr. John Doe" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="username"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Username *</FormLabel>
            <FormDescription>For login (minimum 3 characters)</FormDescription>
            <FormControl>
              <Input placeholder="johndoe" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="twoFactorMethod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Two-Factor Authentication Method *</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select 2FA method" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="authenticator">Authenticator App</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="verificationCallWindow"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Verification Call Window *</FormLabel>
            <FormDescription>Preferred time range for verification call</FormDescription>
            <FormControl>
              <Input placeholder="E.g., Mon-Fri 10:00 AM - 12:00 PM" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
        <h4>Authorized E-Signature / Declaration *</h4>
        
        <FormField
          control={form.control}
          name="authorizedSignature"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type Your Full Name</FormLabel>
              <FormDescription>This serves as your electronic signature</FormDescription>
              <FormControl>
                <Input placeholder="Dr. John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="signatureDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="signaturePlace"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Place</FormLabel>
                <FormControl>
                  <Input placeholder="City" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
          <p className="text-sm text-blue-900">
            I hereby declare that all the information provided is true and accurate to the best of my knowledge. I understand that any false information may result in rejection of my application or termination of my account.
          </p>
        </div>
      </div>
    </div>
  )
}

export default DoctorOnboardingForm