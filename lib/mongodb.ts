import dns from "node:dns";
import { MongoClient, type Db } from "mongodb";

// Some school / campus networks make Node.js fail on MongoDB Atlas SRV DNS lookups.
// Force Node's DNS resolver to use public DNS servers before the MongoDB driver connects.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "dairy_flat_airline";

type GlobalWithMongo = typeof globalThis & {
  _dairyFlatMongoClientPromise?: Promise<MongoClient>;
};

const globalWithMongo = globalThis as GlobalWithMongo;

function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to .env.local and to Vercel Environment Variables.");
  }

  if (process.env.NODE_ENV === "development") {
    if (!globalWithMongo._dairyFlatMongoClientPromise) {
      const client = new MongoClient(uri);
      globalWithMongo._dairyFlatMongoClientPromise = client.connect();
    }
    return globalWithMongo._dairyFlatMongoClientPromise;
  }

  const client = new MongoClient(uri);
  return client.connect();
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(dbName);
}
