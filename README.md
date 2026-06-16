# Backend Koleksi Game 🎮
**Tugas Besar Cloud Computing 2026**
**Nama:** Abdul Hakim Aziz | **NIM:** 2311523020

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MariaDB (via mysql2)

## Cara Menjalankan

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi `.env`
Edit file `.env` dan isi `DB_HOST` dengan IP VM dari asisten:
```env
DB_HOST=34.101.xxx.xxx   # <-- ganti dengan IP VM asisten
DB_PORT=3306
DB_USER=root
DB_PASSWORD=KomputasiAwan2026!
DB_NAME=db_2311523020
PORT=3000
```

### 3. Buat Database di MariaDB
Sebelum menjalankan, pastikan database sudah dibuat:
```sql
CREATE DATABASE IF NOT EXISTS db_2311523020;
```

### 4. Jalankan Server
```bash
# Mode produksi
npm start

# Mode development (auto-restart)
npm run dev
```

---

## Daftar Endpoint

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET | `/health` | Cek status backend & database |
| GET | `/schema` | Struktur data (dibaca frontend) |
| GET | `/games` | Ambil semua data game |
| GET | `/games/:id` | Ambil detail satu game |
| POST | `/games` | Tambah game baru |
| PUT | `/games/:id` | Update data game |
| DELETE | `/games/:id` | Hapus game |

---

## Struktur Tabel `games`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | INT (PK) | Auto increment |
| `title` | VARCHAR(255) | Judul game (**wajib**) |
| `genre` | VARCHAR(100) | Genre game (**wajib**) |
| `platform` | VARCHAR(100) | Platform (**wajib**) |
| `developer` | VARCHAR(255) | Developer (**wajib**) |
| `release_year` | INT | Tahun rilis (**wajib**) |
| `rating` | DECIMAL(3,1) | Rating 0.0 - 10.0 |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu diupdate |

---

## Contoh Request

### POST /games
```json
{
  "title": "The Legend of Zelda: Breath of the Wild",
  "genre": "Action RPG",
  "platform": "Nintendo Switch",
  "developer": "Nintendo",
  "release_year": 2017,
  "rating": 9.7
}
```

### PUT /games/1
```json
{
  "title": "The Legend of Zelda: Tears of the Kingdom",
  "genre": "Action RPG",
  "platform": "Nintendo Switch",
  "developer": "Nintendo",
  "release_year": 2023,
  "rating": 9.8
}
```
