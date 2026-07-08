import cors from 'cors';
import crypto from 'crypto';
import express from 'express';
import type { Request, Response } from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;
const myIP = '10.0.202.80';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'Sample_db',
  waitForConnections: true,
  connectionLimit: 10,
});

function md5Hash(text: string): string {
  return crypto.createHash('md5').update(text).digest('hex');
}

app.get('/api/test', (_req: Request, res: Response) => {
  res.json({
    status: 'Buhay ang Node.js backend ko!',
    oras: new Date().toLocaleTimeString(),
  });
});

app.post('/api/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  try {
    const [rows]: any = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      res.status(400).json({ error: 'Wrong email or password.' });
      return;
    }

    const user = rows[0];
    const hashedInputPassword = md5Hash(password);

    if (hashedInputPassword !== user.password) {
      res.status(400).json({ error: 'Wrong email or password.' });
      return;
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

app.post('/api/register', async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required.' });
    return;
  }

  if (!String(email).trim().toLowerCase().endsWith('@gmail.com')) {
    res.status(400).json({ error: 'Please use a Gmail address ending in @gmail.com.' });
    return;
  }

  try {
    const hashedPassword = md5Hash(password);

    await pool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [
      name,
      email,
      hashedPassword,
    ]);

    res.status(201).json({ success: true });
  } catch (error) {
    const message = (error as Error).message;
    const isDuplicateEmail = message.includes('Duplicate') || message.includes('ER_DUP_ENTRY');

    res.status(isDuplicateEmail ? 409 : 500).json({
      error: isDuplicateEmail ? 'Email is already registered.' : message,
    });
  }
});

app.get('/api/users', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [rows]: any = await pool.query('SELECT id, name, email FROM users ORDER BY id DESC');

    res.json({ success: true, users: rows });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API Server running at http://${myIP}:${PORT}`);
});
