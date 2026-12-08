const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Load backend/.env regardless of which directory the seed command is invoked from.
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

// Initial dispatch hubs across Gujarat and Maharashtra; Mumbai starts non-operational.
const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Dispatch',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Diamond City Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: true,
  },
  {
    name: 'Mumbai Western Terminal',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: false,
  },
];

// Upserts a staff account by email so re-running seed never duplicates users or overwrites live data.
async function ensureStaffUser({ name, email, password, phone, role }) {
  const existing = await Customer.findOne({ email });
  if (existing) {
    console.log(`${role.toUpperCase()} exists: ${existing.email} (role=${existing.role})`);
    return existing;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const created = await Customer.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role,
  });
  console.log(`Inserted ${role.toUpperCase()}: ${created.email} / ${password}`);
  return created;
}

// Idempotently seeds hubs, one delivery agent, and one admin account.
async function seedDatabase() {
  try {
    await connectDB();

    // Upsert each hub by name so existing Hub _ids referenced by parcels remain intact.
    const hubSummaries = [];
    for (const hubData of SEED_HUBS) {
      const hub = await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $setOnInsert: hubData },
        { upsert: true, new: true }
      );
      hubSummaries.push(`${hub.name} (${hub.city} - ${hub.pincode}, operational=${hub.isOperational})`);
    }
    console.log('Seeded Hubs (idempotent):', hubSummaries);

    await ensureStaffUser({
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.com',
      password: 'Agent@123',
      phone: '9876543210',
      role: 'agent',
    });

    await ensureStaffUser({
      name: 'SwiftParcel Admin',
      email: 'admin@swiftparcel.com',
      password: 'Admin@123',
      phone: '9876543211',
      role: 'admin',
    });

    console.log('Demo Staff Credentials -> Agent: agent@swiftparcel.com / Agent@123 | Admin: admin@swiftparcel.com / Admin@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
