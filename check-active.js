const { MongoClient } = require('mongodb');

(async () => {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('erp_scorecard');
    const col = db.collection('questions');
    
    const total = await col.countDocuments();
    const active = await col.countDocuments({ active: true });
    const noActive = await col.countDocuments({ active: { $exists: false } });
    
    console.log(`\nTotal questions: ${total}`);
    console.log(`Active (active: true): ${active}`);
    console.log(`Missing active field: ${noActive}`);
    
    const sample = await col.findOne();
    console.log('\nSample question fields:');
    console.log(`  active: ${sample.active}`);
    console.log(`  status: ${sample.status}`);
    console.log(`  qid: ${sample.qid}`);
  } finally {
    await client.close();
  }
})();
