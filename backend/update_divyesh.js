const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://dreamit:dreamit@dreamit.d4cx1zx.mongodb.net/landscapingandgardenDB?retryWrites=true&w=majority&appName=dreamit';

(async () => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('landscapingandgardenDB');
    
    const hashedPassword = await bcrypt.hash('Divyesh@123', 10);
    const result = await db.collection('users').updateOne(
      { username: 'divyesh' },
      { $set: { password: hashedPassword, updatedAt: new Date() } }
    );
    
    console.log('divyesh password updated:', result.modifiedCount > 0 ? 'Yes' : 'No');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
})();
