import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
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
    role: 'SOCIETY_ADMIN'
  },
  {
    name: 'Cultural Society Admin',
    email: 'cultureadmin@college.com',
    password: 'Admin@123',
    role: 'SOCIETY_ADMIN'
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

export async function ensureDemoUsers() {
  if (!mongoose.connection.readyState) return;

  for (const account of demoUsers) {
    const passwordHash = await bcrypt.hash(account.password, 12);

    await User.findOneAndUpdate(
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
  }

  console.log('Demo users are ready.');
}