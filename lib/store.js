import { MongoClient } from "mongodb";
import { CLINIC, seed, today } from "./queue";

// MongoDB when MONGODB_URI is set, otherwise in-memory (resets on server restart).
// shortcut: read-modify-write without locking, fine for one reception desk; use findOneAndUpdate per action if many staff click at once.
const g = globalThis;
let col;
async function collection() {
  if (!process.env.MONGODB_URI) return null;
  g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect();
  col ??= (await g._mongo).db("clinic_token").collection("queues");
  return col;
}

export async function load() {
  const c = await collection();
  let s = c ? await c.findOne({ _id: CLINIC.id }) : g._queue;
  if (!s || s.date !== today()) await save((s = seed())); // new day = fresh demo data
  return s;
}

export async function save(s) {
  const c = await collection();
  if (c) await c.replaceOne({ _id: s._id }, s, { upsert: true });
  else g._queue = s;
}
