async function testAdmin() {
  // Login
  const loginRes = await fetch('http://localhost:3003/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dr.george@stepone.com', password: 'password123' })
  });
  
  const cookies = loginRes.headers.get('set-cookie');
  console.log('Login:', loginRes.status, cookies ? 'Cookie set' : 'No cookie');
  
  // Test patients
  const patientsRes = await fetch('http://localhost:3003/api/doctor/patients', {
    headers: { 'Cookie': cookies || '' }
  });
  const patientsData = await patientsRes.json();
  console.log('Patients:', JSON.stringify(patientsData, null, 2));
  
  // Test records
  const recordsRes = await fetch('http://localhost:3003/api/doctor/records', {
    headers: { 'Cookie': cookies || '' }
  });
  const recordsData = await recordsRes.json();
  console.log('Records count:', recordsData.records?.length || 0);
  
  // Test appointments
  const apptsRes = await fetch('http://localhost:3003/api/doctor/appointments', {
    headers: { 'Cookie': cookies || '' }
  });
  const apptsData = await apptsRes.json();
  console.log('Appointments count:', apptsData.appointments?.length || 0);
}

testAdmin().catch(console.error);
