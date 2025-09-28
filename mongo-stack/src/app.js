import express from "express";
import { MongoClient } from "mongodb";

const app = express();
app.use(express.json());

const {
  PORT = 3000,
  MONGO_HOST = "mongo",
  MONGO_PORT = 27017,
  MONGO_DB = "appdb",
  MONGO_USER = "root",
  MONGO_PASS = "rootpass",
} = process.env;

const uri = `mongodb://${encodeURIComponent(MONGO_USER)}:${encodeURIComponent(MONGO_PASS)}@${MONGO_HOST}:${MONGO_PORT}/?authSource=admin`;
let client, db, users;

async function initDB() {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(MONGO_DB);
  users = db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });
}

app.get("/health", async (_req, res) => {
  try {
    await db.command({ ping: 1 });
    res.json({ status: "ok", db: true });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
});

app.post("/users", async (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name & email required" });
  try {
    const result = await users.insertOne({ name, email, created_at: new Date() });
    res.status(201).json({ id: result.insertedId, name, email });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/users", async (_req, res) => {
  const list = await users.find({}, { projection: { name: 1, email: 1, created_at: 1 } }).sort({ _id: -1 }).toArray();
  res.json(list);
});

initDB()
  .then(() => app.listen(PORT, () => console.log(`Mongo app listening on :${PORT}`)))
  .catch((err) => {
    console.error("DB init failed:", err);
    process.exit(1);
  });
