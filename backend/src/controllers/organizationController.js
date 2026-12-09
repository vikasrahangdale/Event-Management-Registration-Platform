import Organization from '../models/Organization.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Activity from '../models/Activity.js';

export async function getDashboardData(req, res, next) {
  try {
    const [organization, events, activity] = await Promise.all([
      Organization.findById(req.user.orgId),
      Event.find({ orgId: req.user.orgId }).sort({ createdAt: -1 }),
      Activity.find({ orgId: req.user.orgId }).sort({ createdAt: -1 }).limit(25),
    ]);

    const eventIds = events.map((e) => e._id);
    const registrations = await Registration.find({ eventId: { $in: eventIds } }).sort({ registeredAt: -1 });

    return res.json({
      organization,
      events,
      registrations,
      activity,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const allowed = ['name', 'email', 'phone', 'website', 'location', 'description', 'logo', 'notifications'];
    const patch = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    }

    const updated = await Organization.findByIdAndUpdate(
      req.user.orgId,
      { $set: patch },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: 'Organization not found' });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}
