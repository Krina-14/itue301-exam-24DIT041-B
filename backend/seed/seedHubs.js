const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Load backend/.env regardless of which directory the seed command is invoked from.
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

// Initial dispatch hubs across Gujarat and Maharashtra; Mumbai is marked non-operational for testing.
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

// Connects to MongoDB, resets Hubs, and ensures the default dispatch agent exists.
async function seedDatabase() {
  try {
    await connectDB();

    // Clear existing hubs so re-seeding always produces a clean, predictable list.
    await Hub.deleteMany({});
    const insertedHubs = await Hub.insertMany(SEED_HUBS);
    console.log('Inserted Hubs:', insertedHubs.map((h) => `${h.name} (${h.city} - ${h.pincode}, operational=${h.isOperational})`));

    // Create the default agent account only if it does not already exist.
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });

    if (existingAgent) {
      console.log(`Agent already exists: ${existingAgent.email} (role=${existingAgent.role})`);
    } else {
      // Hash password before saving so plaintext credentials are never stored.
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      const createdAgent = await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log(`Inserted Agent: ${createdAgent.email} (role=${createdAgent.role})`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
