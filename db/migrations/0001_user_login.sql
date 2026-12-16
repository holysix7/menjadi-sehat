-- Skema login: akun pengguna dan sesi login (email + password).

-- Mengisi kolom updated_at otomatis setiap kali baris diubah
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Akun pengguna
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text        NOT NULL CHECK (btrim(name) <> ''),
  -- Wajib huruf kecil tanpa spasi, supaya satu email tidak bisa punya dua akun (A@x.com dan a@x.com).
  email          text        NOT NULL UNIQUE CHECK (email = lower(email) AND email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  password_hash  text        NOT NULL, -- hasil scrypt/argon2 beserta salt-nya, bukan password asli
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- Sesi login: satu baris = satu perangkat yang sedang login.
-- Logout = hapus barisnya. Logout dari semua perangkat = hapus semua baris user itu.
-- ---------------------------------------------------------------------------
CREATE TABLE sessions (
  -- SHA-256 dari token di cookie. Token aslinya tidak disimpan, jadi isi tabel ini
  -- tidak bisa dipakai untuk login kalau database bocor.
  token_hash  bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32),
  user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);
CREATE INDEX sessions_user_idx ON sessions (user_id);
CREATE INDEX sessions_expires_idx ON sessions (expires_at); -- untuk membersihkan sesi kedaluwarsa
