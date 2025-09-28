import express from "express";
import mysql from "mysql2/promise";

const app = express();
app.use(express.json());

const {
  PORT = 3000,
  MYSQL_HOST = "mysql",
  MYSQL_PORT = 3306,
  MYSQL_DATABASE = "appdb",
  MYSQL_USER = "appuser",
  MYSQL_PASSWORD = "apppass",
} = process.env;

let pool;
async function initDB() {
  pool = await mysql.createPool({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10
  });

  // bootstrap tabel sederhana
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

app.get("/health", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ status: "ok", db: rows[0].ok === 1 });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
});

app.post("/users", async (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name & email required" });
  try {
    const [result] = await pool.query("INSERT INTO users (name, email) VALUES (?,?)", [name, email]);
    res.status(201).json({ id: result.insertId, name, email });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/users", async (_req, res) => {
  const [rows] = await pool.query("SELECT id, name, email, created_at FROM users ORDER BY id DESC");
  res.json(rows);
});

initDB()
  .then(() => app.listen(PORT, () => console.log(`MySQL app listening on :${PORT}`)))
  .catch((err) => {
    console.error("DB init failed:", err);
    process.exit(1);
  });
