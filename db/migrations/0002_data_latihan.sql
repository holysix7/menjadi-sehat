-- Jadwal dan checklist per akun. Semua tabel di sini terikat ke user_id,
-- jadi data satu akun tidak tercampur dengan akun lain.

-- Hari sebelum tanggal ini tidak dihitung terlewat.
ALTER TABLE users ADD COLUMN started_on date NOT NULL DEFAULT current_date;

-- ---------------------------------------------------------------------------
-- Versi jadwal: berlaku mulai tanggal starts_on sampai ada versi berikutnya.
-- Mengubah jadwal menambah versi baru, jadi riwayat hari sebelumnya tidak berubah.
-- ---------------------------------------------------------------------------
CREATE TABLE plan_versions (
  user_id    uuid  NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  starts_on  date  NOT NULL,
  week       jsonb NOT NULL CHECK (jsonb_typeof(week) = 'array' AND jsonb_array_length(week) = 7), -- mulai Senin
  exercises  jsonb NOT NULL CHECK (jsonb_typeof(exercises) = 'array'),
  PRIMARY KEY (user_id, starts_on)
);

-- ---------------------------------------------------------------------------
-- Centangan: satu baris = satu hal yang sudah dikerjakan di tanggal itu.
-- key: "kardio", "otot", atau "<id latihan>:<putaran>"
-- ---------------------------------------------------------------------------
CREATE TABLE checks (
  user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  date        date        NOT NULL,
  key         text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, date, key)
);
