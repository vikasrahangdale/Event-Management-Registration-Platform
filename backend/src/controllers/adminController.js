import Organization from '../models/Organization.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Report from '../models/Report.js';
import Activity from '../models/Activity.js';
import PlatformSetting from '../models/PlatformSetting.js';

export async function getAdminOverview(req, res, next) {
  try {
    const [organizations, events, registrations, reports, platformSettings] = await Promise.all([
      Organization.find().sort({ createdAt: -1 }),
      Event.find().sort({ createdAt: -1 }),
      Registration.find().sort({ registeredAt: -1 }),
      Report.find().sort({ createdAt: -1 }),
      PlatformSetting.findOne(),
    ]);

    return res.json({
      organizations,
      events,
      registrations,
      reports,
      platformSettings,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateOrganizationStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ message: 'Status must be active or inactive' });
    }

    const updated = await Organization.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Organization not found' });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}

export async function takeDownEvent(req, res, next) {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'cancelled', registrationClosed: true } },
      { new: true }
    );

    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (req.body?.reportId) {
      await Report.findByIdAndUpdate(req.body.reportId, { $set: { status: 'taken_down' } });
    }

    const reports = await Report.find().sort({ createdAt: -1 });
    return res.json({ event, reports });
  } catch (err) {
    return next(err);
  }
}

export async function updateReportStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!['pending', 'resolved', 'taken_down'].includes(status)) {
      return res.status(400).json({ message: 'Invalid report status' });
    }

    const updated = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Report not found' });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}

export async function updatePlatformSettings(req, res, next) {
  try {
    const settings = await PlatformSetting.findOneAndUpdate(
      {},
      { $set: req.body },
      { new: true, upsert: true }
    );
    return res.json(settings);
  } catch (err) {
    return next(err);
  }
}

export async function resetPlatformData(req, res, next) {
  try {
    await Promise.all([
      Organization.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({}),
      Report.deleteMany({}),
      Activity.deleteMany({}),
    ]);

    const platformSettings = await PlatformSetting.findOne();
    return res.json({
      organizations: [],
      events: [],
      registrations: [],
      reports: [],
      platformSettings,
    });
  } catch (err) {
    return next(err);
  }
}
