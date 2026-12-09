import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, required: true, trim: true },
    logo: { type: String, default: '' },
    description: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: 'Remote / Global' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    notifications: {
      newRegistration: { type: Boolean, default: true },
      dailyDigest: { type: Boolean, default: true },
      capacityAlerts: { type: Boolean, default: true },
      marketingUpdates: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

export default mongoose.model('Organization', organizationSchema);
