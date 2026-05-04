const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    console.log('\n====== UPDATING STAFF PASSWORDS ======\n');
    
    // Define new staff credentials
    const staffCredentials = [
      { username: 'riya', newPassword: 'Riya@123' },
      { username: 'priya', newPassword: 'Priya@123' }
    ];
    
    for (const cred of staffCredentials) {
      const hashedPassword = await bcrypt.hash(cred.newPassword, 10);
      console.log(`Hashing password for ${cred.username}: ${cred.newPassword}`);
      
      const result = await db.collection('staff').updateOne(
        { username: cred.username },
        { $set: { password: hashedPassword, updatedAt: new Date() } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✓ Updated password for ${cred.username}\n`);
      } else {
        console.log(`✗ Failed to update ${cred.username}\n`);
      }
    }
    
    // Display final staff credentials
    console.log('\n====== STAFF LOGIN CREDENTIALS ======\n');
    const staff = await db.collection('staff').find({}).toArray();
    staff.forEach((s) => {
      console.log(`${s.username}: ${s.name} (${s.email})`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
