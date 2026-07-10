import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Society } from '../modules/societies/society.model.js';
import { User } from '../modules/users/user.model.js';

const demoUsers = [
  {
    name: env.SUPER_ADMIN_NAME,
    email: env.SUPER_ADMIN_EMAIL,
    password: env.SUPER_ADMIN_PASSWORD,
    role: 'SUPER_ADMIN'
  },
  {
    name: 'Coding Club Admin',
    email: 'codingadmin@college.com',
    password: 'Admin@123',
    role: 'SOCIETY_ADMIN',
    society: 'Coding Club'
  },
  {
    name: 'Cultural Society Admin',
    email: 'cultureadmin@college.com',
    password: 'Admin@123',
    role: 'SOCIETY_ADMIN',
    society: 'Cultural Society'
  },
  {
    name: 'Demo Student',
    email: 'student@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    interests: ['coding', 'robotics', 'design'],
    department: 'Computer Science',
    course: 'B.Tech',
    year: 2
  }
];

const demoSocieties = [
  {
    name: 'Coding Club',
    description: 'Technical events, hackathons, and coding contests.',
    category: 'TECHNICAL',
    contactEmail: 'codingadmin@college.com'
  },
  {
    name: 'Cultural Society',
    description: 'Music, dance, theatre, and campus cultural festivals.',
    category: 'CULTURAL',
    contactEmail: 'cultureadmin@college.com'
  }
];

export async function ensureDemoUsers() {
  if (!mongoose.connection.readyState) return;

  const usersByEmail = new Map();

  for (const account of demoUsers) {
    const passwordHash = await bcrypt.hash(account.password, 12);

    const user = await User.findOneAndUpdate(
      { email: account.email },
      {
        ...account,
        passwordHash
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    usersByEmail.set(account.email, user);
  }

  for (const society of demoSocieties) {
    const adminAccount = demoUsers.find((account) => account.society === society.name);
    const admin = adminAccount ? usersByEmail.get(adminAccount.email) : null;

    await Society.findOneAndUpdate(
      { name: society.name },
      {
        $set: {
          ...society,
          isActive: true
        },
        ...(admin ? { $addToSet: { admins: admin._id } } : {}),
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );
  }

  console.log('Demo users and societies are ready.');
}
