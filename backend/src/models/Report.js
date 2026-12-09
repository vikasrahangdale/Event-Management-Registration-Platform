import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    eventName: { type: String, required: true },
    organizationName: { type: String, default: '' },
    reporterEmail: { type: String, default: 'anonymous@visitor.com' },
    reason: { type: String, required: true },
    details: { type: String, required: true },
    reportedAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
    status: { type: String, enum: ['pending', 'resolved', 'taken_down'], default: 'pending' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.eventId = String(ret.eventId);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('Report', reportSchema);
