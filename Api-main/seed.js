// seed.js — run this ONCE to create the first admin user
// Usage: node seed.js
// Place this file inside your Api-main folder before running

import 'dotenv/config';
import mongoose from 'mongoose';
import crypto from 'crypto';

// ── connection ──────────────────────────────────────────────
await mongoose.connect(process.env.URI);
console.log('MongoDB connected');

// ── inline hash helpers (mirrors utils/hash.js) ─────────────
const getSalt = () => {
  const size = Number(process.env.SALT_SIZE);
  return crypto.randomBytes(5 * size).toString('base64url').substring(0, size);
};

const hash = (password, salt) => {
  const pepper = process.env.PEPPER;
  const hashed = crypto.createHash('sha512')
    .update(salt + password + pepper)
    .digest('base64url');
  return salt + hashed;
};

// ── user schema (mirrors models/users.model.js) ──────────────
const userSchema = new mongoose.Schema({
  name:      String,
  username:  { type: String, unique: true },
  password:  String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

// ── create the seed user ─────────────────────────────────────
const NAME     = 'Admin';
const USERNAME = 'admin';
const PASSWORD = 'admin123';

const salt     = getSalt();
const hashed   = hash(PASSWORD, salt);

try {
  const user = await User.create({ name: NAME, username: USERNAME, password: hashed });
  console.log(`✅ User created: username="${USERNAME}" password="${PASSWORD}"`);
  console.log('   You can now log in with these credentials.');
} catch (err) {
  if (err.code === 11000) {
    console.log('⚠️  User "admin" already exists — no changes made.');
  } else {
    console.error('❌ Error:', err.message);
  }
}

await mongoose.disconnect();
process.exit(0);
