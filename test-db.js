const { MongoClient } = require('mongodb');

async function check() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('erp_scorecard');
    const count = await db.collection('questions').countDocuments();
    console.log(`\nDatabase contains ${count} questions\n`);
    
    if (count > 0) {
      const first = await db.collection('questions').findOne();
      console.log('First question:');
      console.log(`  QID: ${first.qid}`);
      console.log(`  Text: ${first.text || first.questionText}`);
      console.log(`  Pillar: ${first.pillar}`);
      console.log(`  Active: ${first.active}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.close();
  }
}

check();
