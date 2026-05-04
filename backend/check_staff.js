const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    console.log('\n====== STAFF RECORDS ======\n');
    const staff = await db.collection('staff').find({}).toArray();
    
    staff.forEach((s, i) => {
      console.log(`[${i+1}] Name: ${s.name}`);
      console.log(`    Email: ${s.email}`);
      console.log(`    Username: ${s.username || 'N/A'}`);
      console.log(`    Phone: ${s.phoneNumber || 'N/A'}`);
      console.log(`    Password: ${s.password ? 'YES (field exists)' : 'NO'}`);
      console.log(`    Status: ${s.status || 'N/A'}`);
      console.log(`    All Fields: ${Object.keys(s).filter(k => k !== '_id').join(', ')}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
