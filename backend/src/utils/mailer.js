import { formatDate, formatTime } from './dateFormat.js';

export async function sendRegistrationConfirmationEmail({ registration, event }) {
  if (!registration?.email) {
    return { sent: false, mode: 'skipped', reason: 'No recipient email provided' };
  }

  const subject = `Registration Confirmed: ${event.name} (${registration.registrationId})`;


  const location = event.mode === 'online' ? event.meetingLink || 'Online Virtual Event' : event.venue || 'Venue TBD';


  const text = [
    `Hi ${registration.name},`,
    '',
    `Your registration for "${event.name}" is confirmed.`,
    `Registration ID: ${registration.registrationId}`,
    `Ticket Category: ${registration.ticketCategory} (FREE)`,
    `Date & Time: ${formatDate(event.date)} at ${formatTime(event.startTime)}`,
    `Location: ${location}`,
    '',
    'Keep this Registration ID handy for check-in.',
  ].join('\n');


  

  const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  if (!hasSmtp) {
    console.log(`[Mailer Preview] To: ${registration.email} | Subject: ${subject}`);
    return { sent: true, mode: 'preview', to: registration.email, subject };
  }

  try {
    const { default: nodemailer } = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"EventPulse" <${process.env.SMTP_USER}>`,
      to: registration.email,
      subject,
      text,
    });

    return { sent: true, mode: 'smtp', to: registration.email, subject };
  } catch (err) {
    console.warn('[Mailer Error]', err.message);
    return { sent: false, mode: 'error', reason: err.message };
  }
}
