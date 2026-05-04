const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    console.log('\n====== UPDATING ALL USER PASSWORDS ======\n');
    
    // Define new user credentials - capitalize first letter of username for password
    const userCredentials = [
      { username: 'admin', newPassword: 'Admin@123' },
      { username: 'ayush', newPassword: 'Ayush@123' },
      { username: 'krina', newPassword: 'Krina@123' },
      { username: 'heli', newPassword: 'Heli@123' },
      { username: 'Dipali004', newPassword: 'Dipali@123' }
    ];
    
    for (const cred of userCredentials) {
      const hashedPassword = await bcrypt.hash(cred.newPassword, 10);
      console.log(`Updating ${cred.username}: password -> ${cred.newPassword}`);
      
      const result = await db.collection('users').updateOne(
        { username: cred.username },
        { $set: { password: hashedPassword, updatedAt: new Date() } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✓ Updated ${cred.username}\n`);
      } else {
        console.log(`✗ Failed to update ${cred.username}\n`);
      }
    }
    
    console.log('====== USER LOGIN CREDENTIALS ======\n');
    const users = await db.collection('users').find({}).toArray();
    users.forEach((u) => {
      console.log(`${u.username}: ${u.name} (${u.email})`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
