const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    console.log('\n====== USER PASSWORD CHECK ======\n');
    const users = await db.collection('users').find({}).toArray();
    
    users.forEach((u, i) => {
      const isBcrypt = /^\$2[aby]?\$/.test(String(u.password));
      console.log(`[${i+1}] ${u.username} (${u.name})`);
      console.log(`    Email: ${u.email}`);
      console.log(`    Password: ${u.password}`);
      console.log(`    Format: ${isBcrypt ? 'BCRYPT HASHED' : 'PLAIN TEXT OR OTHER'}`);
      console.log(`    Status: ${u.status || u.isActive}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
