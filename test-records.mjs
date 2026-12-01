async function testRecords() {
  // Login as ADMIN (Dr. George)
  const adminLogin = await fetch('http://localhost:3003/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'dr.george@stepone.com', password: 'password123' })
  });
  const adminCookies = adminLogin.headers.get('set-cookie');
  console.log('Admin login:', adminLogin.status);
  
  // Check ADMIN sees records
  const recordsRes = await fetch('http://localhost:3003/api/doctor/records', {
    headers: { 'Cookie': adminCookies || '' }
  });
  const recordsData = await recordsRes.json();
  console.log('ADMIN records count:', recordsData.records?.length || 0);
  console.log('ADMIN records:', JSON.stringify(recordsData, null, 2));
}

testRecords().catch(console.error);
