import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from './config/db.js';
import Organization from './models/Organization.js';
import Admin from './models/Admin.js';

async function seedTestAccounts() {
  await connectDb();

  const orgEmail = 'organizer@eventpulse.io';
  const existingOrg = await Organization.findOne({ email: orgEmail });
  if (!existingOrg) {
    await Organization.create({
      name: 'Pulse Tech Collective',
      email: orgEmail,
      passwordHash: bcrypt.hashSync('Organizer@123', 10),
      phone: '+1 555 014 2890',
      description: 'Test organization account for reviewing event creation, builders, and attendee management.',
      status: 'active',
    });
    console.log(`Created test organization: ${orgEmail} / Organizer@123`);
  } else {
    console.log(`Test organization already exists: ${orgEmail}`);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eventpulse.io').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: 'Platform Super Admin',
      email: adminEmail,
      passwordHash: bcrypt.hashSync(adminPassword, 10),
    });
    console.log(`Created admin account: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  await mongoose.disconnect();
}

seedTestAccounts().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
