import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Report from '../models/Report.js';
import Activity from '../models/Activity.js';
import { sendRegistrationConfirmationEmail } from '../utils/mailer.js';

export function validateRegistrationResponses(formFields = [], responses = {}) {
  for (const field of formFields) {
    const val = responses[field.label];
    const isEmpty =
      field.type === 'checkbox'
        ? field.options?.length > 0
          ? !Array.isArray(val) || val.length === 0
          : !val
        : field.type === 'file'
          ? !(val && (val.dataUrl || val.name))
          : val === undefined || val === null || String(val).trim() === '';

    if (field.required && isEmpty) {
      return `${field.label} is required`;
    }
    if (isEmpty) continue;

    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val).trim())) {
      return `Enter a valid email address for ${field.label}`;
    }

    if (field.type === 'phone') {
      const digits = String(val).replace(/\D/g, '');
      if (!/^[+\d\s()-]{7,20}$/.test(String(val).trim()) || digits.length < 7 || digits.length > 15) {
        return `Enter a valid phone number for ${field.label}`;
      }
    }

    if ((field.type === 'text' || field.type === 'textarea') && typeof val === 'string') {
      if (field.minLength && val.trim().length < Number(field.minLength)) {
        return `${field.label} must be at least ${field.minLength} characters`;
      }
      if (field.maxLength && val.trim().length > Number(field.maxLength)) {
        return `${field.label} must be at most ${field.maxLength} characters`;
      }
    }

    if (field.type === 'number') {
      const num = Number(val);
      if (Number.isNaN(num)) {
        return `${field.label} must be a valid number`;
      }
      if (field.min !== undefined && field.min !== '' && num < Number(field.min)) {
        return `${field.label} must be at least ${field.min}`;
      }
      if (field.max !== undefined && field.max !== '' && num > Number(field.max)) {
        return `${field.label} must be at most ${field.max}`;
      }
    }
  }
  return null;
}

export async function listPublicEvents(req, res, next) {
  try {
    const published = await Event.find({ status: 'published' }).sort({ date: 1, createdAt: -1 });
    return res.json(published);
  } catch (err) {
    return next(err);
  }
}

export async function getPublicEventBySlug(req, res, next) {
  try {
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.json(event);
  } catch (err) {
    return next(err);
  }
}

export async function registerForEvent(req, res, next) {
  try {
    const { ticketId, responses } = req.body || {};
    if (!ticketId || !responses) {
      return res.status(400).json({ message: 'Ticket selection and responses are required' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.registrationClosed || event.status !== 'published') {
      return res.status(400).json({ message: 'Registration is closed for this event' });
    }

    const ticket = event.tickets.find((t) => t.id === ticketId);
    if (!ticket) return res.status(404).json({ message: 'Ticket tier not found' });

    const today = new Date().toISOString().split('T')[0];
    if (ticket.startDate && today < ticket.startDate) {
      return res.status(400).json({ message: `${ticket.name} registration opens on ${ticket.startDate}` });
    }
    if (ticket.endDate && today > ticket.endDate) {
      return res.status(400).json({ message: `${ticket.name} registration closed after ${ticket.endDate}` });
    }

    const totalEventRegistered = event.tickets.reduce((sum, t) => sum + Number(t.registered || 0), 0);
    if (Number(event.maxRegistrations) > 0 && totalEventRegistered >= Number(event.maxRegistrations)) {
      return res.status(409).json({ message: 'This event has reached its maximum registration limit' });
    }

    if (Number(ticket.registered || 0) >= Number(ticket.quantity)) {
      return res.status(409).json({ message: `${ticket.name} tickets are sold out` });
    }

    const validationError = validateRegistrationResponses(event.formFields || [], responses);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    ticket.registered = Number(ticket.registered || 0) + 1;
    await event.save();

    const name = responses['Full Name'] || Object.values(responses)[0] || 'Participant';
    const email = responses.Email || '';
    const phone = responses.Phone || '';
    const registrationId = `EP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const registration = await Registration.create({
      registrationId,
      eventId: event._id,
      ticketId,
      ticketCategory: ticket.name,
      name,
      email,
      phone,
      responses,
      registeredAt: new Date(),
    });

    await Activity.create({
      orgId: event.orgId,
      type: 'registration',
      title: `New ${ticket.name} registration for ${event.name}`,
      actor: name,
      time: 'Just now',
    });

    const emailStatus = await sendRegistrationConfirmationEmail({ registration, event });

    return res.status(201).json({ registration, event, emailStatus });
  } catch (err) {
    return next(err);
  }
}

export async function getRegistrationConfirmation(req, res, next) {
  try {
    const registration = await Registration.findOne({ registrationId: req.params.registrationId });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });

    const event = await Event.findById(registration.eventId);
    return res.json({ registration, event });
  } catch (err) {
    return next(err);
  }
}

export async function reportEvent(req, res, next) {
  try {
    const { reason, details, reporterEmail } = req.body || {};
    if (!reason || !details) {
      return res.status(400).json({ message: 'Reason and details are required' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const report = await Report.create({
      eventId: event._id,
      eventName: event.name,
      organizationName: event.organizerName,
      reporterEmail: reporterEmail || 'anonymous@visitor.com',
      reason,
      details,
      reportedAt: new Date().toISOString().split('T')[0],
      status: 'pending',
    });

    return res.status(201).json(report);
  } catch (err) {
    return next(err);
  }
}
