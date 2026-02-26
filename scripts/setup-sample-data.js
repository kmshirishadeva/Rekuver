const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://whtmhltwbqctqvlyxgga.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndodG1obHR3YnFjdHF2bHl4Z2dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NDE4ODcsImV4cCI6MjA3NDMxNzg4N30.fpyGgYNi80hkywcjCSrLPibaH_qzgTzBj0Im9b1VPhk'

const supabase = createClient(supabaseUrl, supabaseKey)

async function setupSampleData() {
  console.log('🚀 Setting up Rekuver sample data...')
  
  try {
    // Test connection first
    const { data: testData, error: testError } = await supabase
      .from('hospital')
      .select('count')
      .limit(1)
    
    if (testError) {
      console.log('❌ Database not ready. Please run the SQL migration first.')
      console.log('📋 Go to: https://supabase.com/dashboard/project/whtmhltwbqctqvlyxgga/sql')
      console.log('📋 Copy and run the SQL from: supabase/migrations/001_initial_schema.sql')
      return
    }
    
    console.log('✅ Database connection successful!')
    
    // Check if data already exists
    const { data: existingHospitals } = await supabase
      .from('hospital')
      .select('Hos_id')
      .limit(1)
    
    if (existingHospitals && existingHospitals.length > 0) {
      console.log('ℹ️ Sample data already exists. Skipping...')
      return
    }
    
    console.log('📝 Adding sample data...')
    
    // Add sample hospitals
    const { data: hospitals, error: hospitalError } = await supabase
      .from('hospital')
      .insert([
        {
          name: 'City General Hospital',
          address: '123 Main Street',
          city: 'New York'
        },
        {
          name: 'Metro Medical Center',
          address: '456 Oak Avenue',
          city: 'Los Angeles'
        },
        {
          name: 'Regional Health Center',
          address: '789 Pine Road',
          city: 'Chicago'
        },
        {
          name: 'University Medical Center',
          address: '321 University Drive',
          city: 'Boston'
        }
      ])
      .select()
    
    if (hospitalError) throw hospitalError
    console.log('✅ Added hospitals:', hospitals.length)
    
    // Add sample doctors
    const { data: doctors, error: doctorError } = await supabase
      .from('doctor')
      .insert([
        {
          full_name: 'Dr. Sarah Johnson',
          specialization: 'Cardiothoracic Surgery',
          professional_registration_number: 'MD123456',
          bio: 'Experienced cardiothoracic surgeon with 15+ years of experience in heart surgeries.'
        },
        {
          full_name: 'Dr. Michael Chen',
          specialization: 'Orthopedic Surgery',
          professional_registration_number: 'MD789012',
          bio: 'Specialist in joint replacement and sports medicine with advanced training.'
        },
        {
          full_name: 'Dr. Emily Rodriguez',
          specialization: 'Neurosurgery',
          professional_registration_number: 'MD345678',
          bio: 'Expert in minimally invasive neurosurgical procedures and brain tumor surgery.'
        },
        {
          full_name: 'Dr. James Wilson',
          specialization: 'Plastic Surgery',
          professional_registration_number: 'MD901234',
          bio: 'Board-certified plastic surgeon specializing in reconstructive and cosmetic procedures.'
        },
        {
          full_name: 'Dr. Lisa Thompson',
          specialization: 'General Surgery',
          professional_registration_number: 'MD567890',
          bio: 'General surgeon with expertise in laparoscopic and robotic procedures.'
        }
      ])
      .select()
    
    if (doctorError) throw doctorError
    console.log('✅ Added doctors:', doctors.length)
    
    // Add sample surgeries
    const { data: surgeries, error: surgeryError } = await supabase
      .from('surgery')
      .insert([
        {
          name: 'Heart Bypass Surgery',
          description: 'Coronary artery bypass grafting (CABG) procedure to restore blood flow to the heart',
          category: 'Cardiothoracic'
        },
        {
          name: 'Knee Replacement',
          description: 'Total knee arthroplasty procedure to replace damaged knee joint',
          category: 'Orthopedic'
        },
        {
          name: 'Brain Tumor Removal',
          description: 'Craniotomy for brain tumor resection using advanced neurosurgical techniques',
          category: 'Neurosurgery'
        },
        {
          name: 'Hip Replacement',
          description: 'Total hip arthroplasty procedure to replace damaged hip joint',
          category: 'Orthopedic'
        },
        {
          name: 'Breast Reconstruction',
          description: 'Reconstructive surgery following mastectomy using advanced plastic surgery techniques',
          category: 'Plastic Surgery'
        },
        {
          name: 'Gallbladder Removal',
          description: 'Laparoscopic cholecystectomy for gallstone removal',
          category: 'General Surgery'
        },
        {
          name: 'Spinal Fusion',
          description: 'Surgical procedure to join two or more vertebrae in the spine',
          category: 'Neurosurgery'
        },
        {
          name: 'Shoulder Replacement',
          description: 'Total shoulder arthroplasty to replace damaged shoulder joint',
          category: 'Orthopedic'
        }
      ])
      .select()
    
    if (surgeryError) throw surgeryError
    console.log('✅ Added surgeries:', surgeries.length)
    
    // Link doctors to hospitals
    const docHospLinks = []
    for (const doctor of doctors) {
      // Each doctor works at 2-3 hospitals
      const hospitalCount = Math.floor(Math.random() * 2) + 2
      const shuffledHospitals = [...hospitals].sort(() => 0.5 - Math.random())
      
      for (let i = 0; i < hospitalCount; i++) {
        docHospLinks.push({
          Doc_id: doctor.Doc_id,
          Hos_id: shuffledHospitals[i].Hos_id
        })
      }
    }
    
    const { data: docHosp, error: docHospError } = await supabase
      .from('doc_hosp')
      .insert(docHospLinks)
      .select()
    
    if (docHospError) throw docHospError
    console.log('✅ Linked doctors to hospitals:', docHosp.length)
    
    // Add surgery offerings with realistic prices
    const offerings = []
    const priceRanges = {
      'Heart Bypass Surgery': { min: 40000, max: 60000 },
      'Knee Replacement': { min: 20000, max: 35000 },
      'Brain Tumor Removal': { min: 60000, max: 90000 },
      'Hip Replacement': { min: 25000, max: 40000 },
      'Breast Reconstruction': { min: 15000, max: 30000 },
      'Gallbladder Removal': { min: 8000, max: 15000 },
      'Spinal Fusion': { min: 35000, max: 55000 },
      'Shoulder Replacement': { min: 20000, max: 35000 }
    }
    
    for (const surgery of surgeries) {
      // Find doctors who can perform this surgery
      const suitableDoctors = doctors.filter(doctor => {
        const specialization = doctor.specialization.toLowerCase()
        const surgeryCategory = surgery.category.toLowerCase()
        return specialization.includes(surgeryCategory.split(' ')[0]) || 
               specialization.includes('general')
      })
      
      if (suitableDoctors.length === 0) continue
      
      // Create offerings for each suitable doctor at their hospitals
      for (const doctor of suitableDoctors) {
        const doctorHospitals = docHosp.filter(dh => dh.Doc_id === doctor.Doc_id)
        
        for (const docHospLink of doctorHospitals) {
          const priceRange = priceRanges[surgery.name] || { min: 10000, max: 50000 }
          const price = Math.floor(Math.random() * (priceRange.max - priceRange.min + 1)) + priceRange.min
          
          offerings.push({
            Sug_id: surgery.Sug_id,
            Doc_id: doctor.Doc_id,
            Hos_id: docHospLink.Hos_id,
            price: price,
            description: `${surgery.description} performed by ${doctor.full_name} at ${hospitals.find(h => h.Hos_id === docHospLink.Hos_id)?.name}`
          })
        }
      }
    }
    
    const { data: surgeryOfferings, error: offeringError } = await supabase
      .from('sug_doc_hos')
      .insert(offerings)
      .select()
    
    if (offeringError) throw offeringError
    console.log('✅ Added surgery offerings:', surgeryOfferings.length)
    
    console.log('🎉 Sample data setup complete!')
    console.log('📊 Summary:')
    console.log(`   - ${hospitals.length} hospitals`)
    console.log(`   - ${doctors.length} doctors`)
    console.log(`   - ${surgeries.length} surgery types`)
    console.log(`   - ${docHosp.length} doctor-hospital affiliations`)
    console.log(`   - ${surgeryOfferings.length} surgery offerings`)
    console.log('🌐 Visit http://localhost:3000/surgeries to see the data')
    
  } catch (error) {
    console.error('❌ Error setting up sample data:', error.message)
  }
}

setupSampleData()
