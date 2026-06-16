require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== STUDENT INFO =====
const STUDENT = {
  name: 'Abdul Hakim Aziz',
  nim: '2311523020',
};

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== DATABASE CONNECTION POOL =====
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ===== INIT TABLE =====
async function initDatabase() {
  try {
    const conn = await pool.getConnection();
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS games (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        genre VARCHAR(100) NOT NULL,
        platform VARCHAR(100) NOT NULL,
        developer VARCHAR(255) NOT NULL,
        release_year INT NOT NULL,
        rating DECIMAL(3,1) DEFAULT 0.0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    conn.release();
    console.log('✅ Table "games" is ready.');
  } catch (err) {
    console.error('❌ Failed to initialize database table:', err.message);
  }
}

// ===== HELPER: CHECK DB CONNECTION =====
async function checkDbConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    return true;
  } catch {
    return false;
  }
}

// ===================================================
// ENDPOINT: GET /health
// ===================================================
app.get('/health', async (req, res) => {
  const isConnected = await checkDbConnection();
  if (isConnected) {
    return res.status(200).json({
      status: 'success',
      message: 'Backend is running',
      database: 'connected',
      student: STUDENT,
    });
  } else {
    return res.status(200).json({
      status: 'error',
      message: 'Backend is running, but database is not connected',
      database: 'disconnected',
      student: STUDENT,
    });
  }
});

// ===================================================
// ENDPOINT: GET /schema
// ===================================================
app.get('/schema', (req, res) => {
  res.status(200).json({
    student: STUDENT,
    resource: {
      name: 'games',
      label: 'Koleksi Game',
      description: 'Aplikasi untuk mengelola koleksi game dari berbagai platform',
    },
    fields: [
      {
        name: 'title',
        label: 'Judul Game',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'genre',
        label: 'Genre',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'platform',
        label: 'Platform',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'developer',
        label: 'Developer',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'release_year',
        label: 'Tahun Rilis',
        type: 'number',
        required: true,
        showInTable: true,
      },
      {
        name: 'rating',
        label: 'Rating (0-10)',
        type: 'number',
        required: false,
        showInTable: true,
      },
    ],
    endpoints: {
      list: '/games',
      detail: '/games/{id}',
      create: '/games',
      update: '/games/{id}',
      delete: '/games/{id}',
    },
  });
});

// ===================================================
// ENDPOINT: GET /games — Ambil semua data game
// ===================================================
app.get('/games', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM games ORDER BY id ASC');
    res.status(200).json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve data',
      error: err.message,
    });
  }
});

// ===================================================
// ENDPOINT: GET /games/:id — Ambil detail satu game
// ===================================================
app.get('/games/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM games WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Game with id ${id} not found`,
      });
    }
    res.status(200).json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve data',
      error: err.message,
    });
  }
});

// ===================================================
// ENDPOINT: POST /games — Tambah game baru
// ===================================================
app.post('/games', async (req, res) => {
  const { title, genre, platform, developer, release_year, rating } = req.body;

  // Validasi field wajib
  if (!title || !genre || !platform || !developer || !release_year) {
    return res.status(400).json({
      status: 'error',
      message: 'Fields title, genre, platform, developer, and release_year are required',
    });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO games (title, genre, platform, developer, release_year, rating) VALUES (?, ?, ?, ?, ?, ?)',
      [title, genre, platform, developer, release_year, rating || 0.0]
    );

    const [newGame] = await pool.execute('SELECT * FROM games WHERE id = ?', [result.insertId]);

    res.status(201).json({
      status: 'success',
      message: 'Data created successfully',
      data: newGame[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create data',
      error: err.message,
    });
  }
});

// ===================================================
// ENDPOINT: PUT /games/:id — Update data game
// ===================================================
app.put('/games/:id', async (req, res) => {
  const { id } = req.params;
  const { title, genre, platform, developer, release_year, rating } = req.body;

  // Validasi field wajib
  if (!title || !genre || !platform || !developer || !release_year) {
    return res.status(400).json({
      status: 'error',
      message: 'Fields title, genre, platform, developer, and release_year are required',
    });
  }

  try {
    const [existing] = await pool.execute('SELECT * FROM games WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Game with id ${id} not found`,
      });
    }

    await pool.execute(
      'UPDATE games SET title=?, genre=?, platform=?, developer=?, release_year=?, rating=? WHERE id=?',
      [title, genre, platform, developer, release_year, rating ?? existing[0].rating, id]
    );

    const [updated] = await pool.execute('SELECT * FROM games WHERE id = ?', [id]);

    res.status(200).json({
      status: 'success',
      message: 'Data updated successfully',
      data: updated[0],
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update data',
      error: err.message,
    });
  }
});

// ===================================================
// ENDPOINT: DELETE /games/:id — Hapus game
// ===================================================
app.delete('/games/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [existing] = await pool.execute('SELECT * FROM games WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Game with id ${id} not found`,
      });
    }

    await pool.execute('DELETE FROM games WHERE id = ?', [id]);

    res.status(200).json({
      status: 'success',
      message: 'Data deleted successfully',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete data',
      error: err.message,
    });
  }
});

// ===== 404 HANDLER =====
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.url} not found`,
  });
});

// ===== START SERVER =====
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`👤 Student: ${STUDENT.name} (${STUDENT.nim})`);
  await initDatabase();
});
