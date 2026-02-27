import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'erp_scorecard';

let cachedClient = null;
let cachedDb = null;

// simple in-memory collection implementation for fallback
const inMemoryStore = {};
let useMemoryFallback = false;

function matchQuery(doc, query) {
  // only simple equality matching for top-level fields
  return Object.keys(query || {}).every((k) => {
    if (query[k] && typeof query[k] === 'object' && '$regex' in query[k]) {
      const re = new RegExp(query[k]['$regex'], query[k]['$options'] || '');
      return re.test(doc[k]);
    }
    return doc[k] === query[k];
  });
}

function getInMemoryCollection(name) {
  if (!inMemoryStore[name]) inMemoryStore[name] = [];
  let arr = inMemoryStore[name];

  return {
    countDocuments: async (query = {}) => arr.filter((d) => matchQuery(d, query)).length,
    insertMany: async (docs) => {
      arr.push(...docs);
      return { insertedCount: docs.length };
    },
    insertOne: async (doc) => {
      arr.push(doc);
      return { insertedId: doc.id || null };
    },
    find: (query = {}) => ({
      sort: () => ({
        toArray: async () => arr.filter((d) => matchQuery(d, query)),
      }),
      toArray: async () => arr.filter((d) => matchQuery(d, query)),
    }),
    findOne: async (query = {}, options = {}) => {
      let results = arr.filter((d) => matchQuery(d, query));
      if (options.sort) {
        const [sortKey, sortDir] = Object.entries(options.sort)[0] || ['createdAt', -1];
        results.sort((a, b) => {
          const aVal = a[sortKey];
          const bVal = b[sortKey];
          if (aVal < bVal) return sortDir === 1 ? -1 : 1;
          if (aVal > bVal) return sortDir === 1 ? 1 : -1;
          return 0;
        });
      }
      return results[0] || null;
    },
    updateOne: async (filter, update, options = {}) => {
      const idx = arr.findIndex((d) => matchQuery(d, filter));
      if (idx === -1) {
        if (options.upsert) {
          const newDoc = { ...filter, ...((update.$set) || {}) };
          arr.push(newDoc);
          return { upsertedCount: 1 };
        }
        return { matchedCount: 0, modifiedCount: 0 };
      }
      arr[idx] = { ...arr[idx], ...((update.$set) || {}) };
      return { matchedCount: 1, modifiedCount: 1 };
    },
    deleteOne: async (filter = {}) => {
      const idx = arr.findIndex((d) => matchQuery(d, filter));
      if (idx === -1) {
        return { deletedCount: 0 };
      }
      arr.splice(idx, 1);
      inMemoryStore[name] = arr;
      return { deletedCount: 1 };
    },
    deleteMany: async (filter = {}) => {
      const original = arr.length;
      arr = arr.filter((d) => !matchQuery(d, filter));
      inMemoryStore[name] = arr;
      return { deletedCount: original - arr.length };
    },
  };
}

export async function connectToDatabase() {
  if (useMemoryFallback && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  if (cachedClient && cachedDb && !useMemoryFallback) {
    return { client: cachedClient, db: cachedDb };
  }

  if (!uri) {
    console.warn('MONGO_URL not set; using in-memory database');
    const fakeDb = { collection: getInMemoryCollection };
    cachedClient = {};
    cachedDb = fakeDb;
    useMemoryFallback = true;
    return { client: cachedClient, db: cachedDb };
  }

  try {
    console.log('Connecting to MongoDB with URI', uri);
    const client = await MongoClient.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 5,
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
      family: 4, // Force IPv4
    });
    const db = client.db(dbName);
    cachedClient = client;
    cachedDb = db;
    console.log('✓ MongoDB connection established to', dbName);
    return { client, db };
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    console.warn('Falling back to in-memory database');
    const fakeDb = { collection: getInMemoryCollection };
    cachedClient = {};
    cachedDb = fakeDb;
    useMemoryFallback = true;
    return { client: cachedClient, db: cachedDb };
  }
}


export async function getCollection(collectionName) {
  const { db } = await connectToDatabase();
  return db.collection(collectionName);
}