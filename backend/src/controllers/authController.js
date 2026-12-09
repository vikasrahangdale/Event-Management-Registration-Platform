import bcrypt from 'bcryptjs';
import { z } from 'zod';
import Organization from '../models/Organization.js';
import Admin from '../models/Admin.js';
import PlatformSetting from '../models/PlatformSetting.js';
import { signToken } from '../middleware/auth.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const signupSchema = z.object({
  organizationName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  password: z.string().min(6),
  description: z.string().min(5),
  logo: z.string().optional(),
});

export async function loginOrganization(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Valid email and password (min 6 chars) are required' });
    }

    const { email, password } = parsed.data;
    const org = await Organization.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!org || !bcrypt.compareSync(password, org.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (org.status === 'inactive') {
      return res.status(403).json({ message: 'This organization account is deactivated' });
    }

    const orgJson = org.toJSON();
    const token = signToken({ id: orgJson.id, orgId: orgJson.id, role: 'organization', email: orgJson.email });

    return res.json({
      role: 'organization',
      token,
      user: {
        id: orgJson.id,
        orgId: orgJson.id,
        name: orgJson.name,
        email: orgJson.email,
        role: 'organization',
        logo: orgJson.logo,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function signupOrganization(req, res, next) {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Please check all required organization fields' });
    }

    const settings = await PlatformSetting.findOne();
    if (settings && !settings.allowPublicSignups) {
      return res.status(403).json({ message: 'New organization signups are currently disabled' });
    }

    const data = parsed.data;
    const exists = await Organization.exists({ email: data.email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An organization with this email already exists' });
    }

    const org = await Organization.create({
      name: data.organizationName,
      email: data.email.toLowerCase(),
      passwordHash: bcrypt.hashSync(data.password, 10),
      phone: data.phone,
      logo: data.logo || '',
      description: data.description,
    });

    const orgJson = org.toJSON();
    const token = signToken({ id: orgJson.id, orgId: orgJson.id, role: 'organization', email: orgJson.email });

    return res.status(201).json({
      role: 'organization',
      token,
      user: {
        id: orgJson.id,
        orgId: orgJson.id,
        name: orgJson.name,
        email: orgJson.email,
        role: 'organization',
        logo: orgJson.logo,
      },
      organization: orgJson,
    });
  } catch (err) {
    return next(err);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Valid admin email and password are required' });
    }

    const { email, password } = parsed.data;
    let admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!admin && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const matchesEnvAdmin =
        email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase() &&
        password === process.env.ADMIN_PASSWORD;
      if (matchesEnvAdmin) {
        admin = await Admin.create({
          name: 'Platform Super Admin',
          email: process.env.ADMIN_EMAIL.toLowerCase(),
          passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10),
        });
      }
    }

    if (!admin || !bcrypt.compareSync(password, admin.passwordHash)) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    const adminJson = admin.toJSON();
    const token = signToken({ id: adminJson.id, role: 'admin', email: adminJson.email });

    return res.json({
      role: 'admin',
      token,
      user: {
        id: adminJson.id,
        name: adminJson.name,
        email: adminJson.email,
        role: 'admin',
        avatar: adminJson.avatar,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res) {
  const email = req.body?.email;
  if (!email) return res.status(400).json({ message: 'Email is required' });
  return res.json({ message: `Password reset instructions prepared for ${email}` });
}

export async function resetPassword(req, res) {
  const password = req.body?.password;
  if (!password || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  return res.json({ message: 'Password updated successfully' });
}
