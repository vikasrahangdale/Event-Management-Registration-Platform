import mongoose from 'mongoose';

const ticketTierSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    registered: { type: Number, default: 0, min: 0 },
    maxPerRegistration: { type: Number, default: 1, min: 1 },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    price: { type: Number, default: 0 },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Technology & AI' },
    date: { type: String, required: true },
    startTime: { type: String, default: '10:00' },
    endTime: { type: String, default: '17:00' },
    mode: { type: String, enum: ['offline', 'online'], default: 'offline' },
    venue: { type: String, default: '' },
    meetingLink: { type: String, default: '' },
    organizerName: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    banner: { type: String, default: '' },
    logo: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'completed', 'cancelled'],
      default: 'draft',
    },
    registrationClosed: { type: Boolean, default: false },
    maxRegistrations: { type: Number, default: 0, min: 0 },
    galleryImages: { type: [String], default: [] },
    promoVideoUrl: { type: String, default: '' },
    tickets: { type: [ticketTierSchema], default: [] },
    landingSections: { type: [mongoose.Schema.Types.Mixed], default: [] },
    formFields: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        ret.orgId = String(ret.orgId);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('Event', eventSchema);
