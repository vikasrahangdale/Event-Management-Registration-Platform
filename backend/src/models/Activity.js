import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    actor: { type: String, default: 'Organization' },
    time: { type: String, default: 'Just now' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        if (ret.orgId) ret.orgId = String(ret.orgId);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('Activity', activitySchema);
