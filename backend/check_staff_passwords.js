const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    console.log('\n====== STAFF PASSWORD FORMAT ======\n');
    const staff = await db.collection('staff').find({}).toArray();
    
    staff.forEach((s, i) => {
      const isBcrypt = /^\$2[aby]?\$/.test(String(s.password));
      console.log(`[${i+1}] ${s.username} (${s.name})`);
      console.log(`    Password: ${s.password}`);
      console.log(`    Format: ${isBcrypt ? 'BCRYPT HASHED' : 'PLAIN TEXT OR OTHER'}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
