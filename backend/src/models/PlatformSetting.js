import mongoose from 'mongoose';

const platformSettingSchema = new mongoose.Schema(
  {
    platformName: { type: String, default: 'EventPulse' },
    supportEmail: { type: String, default: 'support@eventpulse.io' },
    allowPublicSignups: { type: Boolean, default: true },
    requireEmailVerification: { type: Boolean, default: false },
    maxTicketsPerEvent: { type: Number, default: 5000 },
    maintenanceMode: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('PlatformSetting', platformSettingSchema);
