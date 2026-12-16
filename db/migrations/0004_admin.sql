-- Admin boleh mendaftarkan akun baru dan mengganti password akun lain.
ALTER TABLE auth.users ADD COLUMN is_admin boolean NOT NULL DEFAULT false;

-- Di database yang sudah terisi, akun yang paling dulu dibuat jadi admin.
UPDATE auth.users SET is_admin = true
WHERE id = (SELECT id FROM auth.users ORDER BY created_at, id LIMIT 1);
