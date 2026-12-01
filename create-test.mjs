async function createTest() {
  // 1. Login as patient
  const loginRes = await fetch('http://localhost:3003/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@patient.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  const loginCookies = loginRes.headers.get('set-cookie');
  console.log('Patient login:', loginData.success);
  
  // 2. Create appointment with Dr. George - using PT_CONSULTATION
  const apptRes = await fetch('http://localhost:3003/api/appointments', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': loginCookies || ''
    },
    body: JSON.stringify({
      serviceId: 'cmx33e25q0009d792kefot6cg', // PT_CONSULTATION
      doctorId: 'cmx33e23m0000d792hk7466xe', // Dr. George ID
      preferredDate: '2025-12-01',
      preferredTime: '15:00',
      notes: 'Test appointment'
    })
  });
  const apptData = await apptRes.json();
  console.log('Appointment created:', JSON.stringify(apptData, null, 2));
  
  // 3. Test ADMIN (Dr. George) can see this appointment
  const adminLogin = await fetch('http://localhost:3003/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dr.george@stepone.com', password: 'password123' })
  });
  const adminCookies = adminLogin.headers.get('set-cookie');
  console.log('Admin login:', adminLogin.status);
  
  // 4. Check ADMIN sees all appointments
  const apptsRes = await fetch('http://localhost:3003/api/doctor/appointments', {
    headers: { 'Cookie': adminCookies || '' }
  });
  const apptsData = await apptsRes.json();
  console.log('ADMIN appointments:', JSON.stringify(apptsData, null, 2));
  
  // 5. Check ADMIN sees all patients
  const patientsRes = await fetch('http://localhost:3003/api/doctor/patients', {
    headers: { 'Cookie': adminCookies || '' }
  });
  const patientsData = await patientsRes.json();
  console.log('ADMIN patients:', JSON.stringify(patientsData, null, 2));
}

createTest().catch(console.error);
