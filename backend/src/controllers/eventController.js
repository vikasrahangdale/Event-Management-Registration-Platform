import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Activity from '../models/Activity.js';

function makeSlug(text = '') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function logOrgActivity(orgId, type, title, actor) {
  await Activity.create({
    orgId,
    type,
    title,
    actor: actor || 'Organization',
    time: 'Just now',
  });
}

export async function listOrgEvents(req, res, next) {
  try {
    const events = await Event.find({ orgId: req.user.orgId }).sort({ createdAt: -1 });
    return res.json(events);
  } catch (err) {
    return next(err);
  }
}

export async function getOrgEvent(req, res, next) {
  try {
    const event = await Event.findOne({ _id: req.params.id, orgId: req.user.orgId });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json(event);
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const payload = req.body;
    if (!payload?.name?.trim()) {
      return res.status(400).json({ message: 'Event name is required' });
    }

    const baseSlug = makeSlug(payload.name) || `event-${Date.now().toString(36)}`;
    const slugConflict = await Event.exists({ slug: baseSlug });
    const slug = slugConflict ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const event = await Event.create({
      orgId: req.user.orgId,
      slug,
      name: payload.name.trim(),
      description: payload.description || '',
      category: payload.category || 'Technology & AI',
      date: payload.date,
      startTime: payload.startTime || '10:00',
      endTime: payload.endTime || '17:00',
      mode: payload.mode || 'offline',
      venue: payload.venue || '',
      meetingLink: payload.meetingLink || '',
      organizerName: payload.organizerName || 'Organization Team',
      contactEmail: payload.contactEmail || '',
      contactPhone: payload.contactPhone || '',
      banner: payload.banner || '',
      logo: payload.logo || '',
      galleryImages: payload.galleryImages || [],
      promoVideoUrl: payload.promoVideoUrl || '',
      maxRegistrations: Number(payload.maxRegistrations || 0),
      status: payload.status || 'draft',
      registrationClosed: false,
      tickets: payload.tickets || [],
      landingSections: payload.landingSections || [],
      formFields: payload.formFields || [],
    });

    await logOrgActivity(req.user.orgId, 'create', `Created event "${event.name}"`, event.organizerName);
    return res.status(201).json(event);
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { activityLabel, _id, id, orgId, ...patch } = req.body;
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, orgId: req.user.orgId },
      { $set: patch },
      { new: true, runValidators: true }
    );

    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (activityLabel) {
      await logOrgActivity(req.user.orgId, 'update', `${activityLabel} for "${event.name}"`, event.organizerName);
    }
    return res.json(event);
  } catch (err) {
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const deleted = await Event.findOneAndDelete({ _id: req.params.id, orgId: req.user.orgId });
    if (!deleted) return res.status(404).json({ message: 'Event not found' });

    await Registration.deleteMany({ eventId: deleted._id });
    await logOrgActivity(req.user.orgId, 'delete', `Deleted event "${deleted.name}"`, deleted.organizerName);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}

export async function listEventParticipants(req, res, next) {
  try {
    const event = await Event.findOne({ _id: req.params.id, orgId: req.user.orgId });
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const participants = await Registration.find({ eventId: event._id }).sort({ registeredAt: -1 });
    return res.json(participants);
  } catch (err) {
    return next(err);
  }
}
