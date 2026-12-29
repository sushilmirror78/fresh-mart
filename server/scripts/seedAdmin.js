require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const name = process.env.ADMIN_SEED_NAME || 'Savariya Kirana Admin';
  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;

  if (!email || !password) {
    console.error(
      'Missing ADMIN_SEED_EMAIL or ADMIN_SEED_PASSWORD in server/.env. Aborting.'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('ADMIN_SEED_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  await connectDB();

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await Admin.findOne({ email: normalizedEmail });

  if (existing) {
    existing.name = name;
    existing.password = password;
    existing.role = 'superadmin';
    existing.isActive = true;
    await existing.save();
    console.log(`Updated existing superadmin account: ${normalizedEmail}`);
  } else {
    await Admin.create({
      name,
      email: normalizedEmail,
      password,
      role: 'superadmin',
      isActive: true,
    });
    console.log(`Created superadmin account: ${normalizedEmail}`);
  }

  await mongoose.disconnect();
};

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err.message);
  process.exit(1);
});
