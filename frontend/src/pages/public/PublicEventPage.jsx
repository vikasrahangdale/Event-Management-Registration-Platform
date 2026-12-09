import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, ExternalLink, Flag, MapPin, PlayCircle, Ticket, Users, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { usePublicEvent } from '../../hooks/usePublicEvent';
import LandingSectionRenderer from '../../components/landing-builder/LandingSectionRenderer';
import RegistrationFormPanel, { getTicketAvailability } from '../../components/events/RegistrationFormPanel';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import { formatDate, formatTime, getTicketTotals } from '../../utils/helpers';

export default function PublicEventPage() {
  const { slug } = useParams();
  const { addReport } = useAppData();
  const { event, loading } = usePublicEvent(slug);

  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate Content');
  const [reportEmail, setReportEmail] = useState('');
  const [reportDetails, setReportDetails] = useState('');

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <LoadingState message="Loading event details..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title="Event Not Found"
          description="This event URL does not exist or may have been removed."
          action={
            <Link to="/" className="btn btn-primary btn-md">
              Browse All Events
            </Link>
          }
        />
      </div>
    );
  }

  if (event.status === 'cancelled') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title="Event Unavailable"
          description="This event has been cancelled or taken down by the platform administrators."
          action={
            <Link to="/" className="btn btn-primary btn-md">
              Explore Other Events
            </Link>
          }
        />
      </div>
    );
  }

  const { totalCapacity, registeredSeats, remainingSeats } = getTicketTotals(event.tickets);
  const eventMaxReached = Number(event.maxRegistrations) > 0 && registeredSeats >= Number(event.maxRegistrations);
  const effectiveRemaining =
    Number(event.maxRegistrations) > 0
      ? Math.max(0, Math.min(remainingSeats, Number(event.maxRegistrations) - registeredSeats))
      : remainingSeats;
  const allTicketsUnavailable = (event.tickets || []).every((t) => getTicketAvailability(t, event).unavailable);
  const isClosed =
    event.registrationClosed || event.status !== 'published' || eventMaxReached || allTicketsUnavailable;

  const scrollToRegistration = (ticketId = '') => {
    if (ticketId) setSelectedTicketId(ticketId);
    const el = document.getElementById('register');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!reportDetails.trim()) {
      toast.error('Please enter details for the report.');
      return;
    }
    try {
      await addReport({
        eventId: event.id,
        reporterEmail: reportEmail || 'anonymous@visitor.com',
        reason: reportReason,
        details: reportDetails,
      });
      toast.success('Report submitted to platform moderation.');
      setReportOpen(false);
      setReportDetails('');
      setReportEmail('');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="bg-[var(--bg-primary)] text-main">
      {/* Quick Floating Event Bar */}
      <div className="border-b border-theme bg-white/95 dark:bg-[#183037]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={event.logo}
              alt={event.name}
              className="w-9 h-9 rounded-xl object-cover border border-theme shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-main truncate">{event.name}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#34A99D]" />
                  {formatDate(event.date)} • {formatTime(event.startTime)}
                </span>
                <span className="inline-flex items-center gap-1">
                  {event.mode === 'online' ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                  {event.mode === 'online' ? 'Online' : event.venue}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FFF3C8] dark:bg-[#1D3840] border border-[#E5CB90] dark:border-[#2F5965] text-[#458393] dark:text-[#E5CB90]">
              {effectiveRemaining} seats left
            </span>
            <button
              type="button"
              disabled={isClosed}
              onClick={() => scrollToRegistration()}
              className="btn btn-primary btn-sm"
            >
              {isClosed ? 'Registration Closed' : 'Register Now'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Landing Page Sections */}
      <div>
        {(event.landingSections || []).map((section) => (
          <LandingSectionRenderer
            key={section.id}
            section={section}
            event={event}
            onRegisterClick={isClosed ? undefined : () => scrollToRegistration()}
          />
        ))}
      </div>

      {/* Bonus Gallery & Promotional Video */}
      {((event.galleryImages && event.galleryImages.length > 0) || event.promoVideoUrl) && (
        <section className="py-12 border-t border-theme bg-white dark:bg-[#122328]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#34A99D]">Event Media</span>
                <h2 className="text-xl sm:text-2xl font-bold text-main mt-1">Highlights Gallery</h2>
              </div>
              {event.promoVideoUrl && (
                <a
                  href={event.promoVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm w-fit"
                >
                  <PlayCircle className="w-4 h-4 text-[#34A99D]" />
                  Watch Promo Video
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            {event.galleryImages?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {event.galleryImages.map((imgSrc, idx) => (
                  <div key={idx} className="rounded-2xl overflow-hidden border border-theme bg-[#FFF3C8] dark:bg-[#183037]">
                    <img src={imgSrc} alt={`${event.name} preview ${idx + 1}`} className="w-full h-48 object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tickets & Embedded Registration Section */}
      <section id="register" className="py-14 sm:py-20 bg-[#FFF3C8] dark:bg-[#183037] border-t border-[#E5CB90] dark:border-[#2F5965]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#34A99D]">Free Admission</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#17323A] dark:text-[#FFF3C8] mt-1">
                Select Your Pass &amp; Register Online
              </h2>
              <p className="text-sm text-[#458393] dark:text-[#B9CED3] mt-1">
                {registeredSeats} of {Number(event.maxRegistrations) > 0 ? event.maxRegistrations : totalCapacity} total seats claimed • Instant QR pass upon registration
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs text-[#458393] dark:text-[#B9CED3] hover:text-rose-500 transition cursor-pointer w-fit"
            >
              <Flag className="w-3.5 h-3.5" />
              Report Event
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(event.tickets || []).map((ticket) => {
              const avail = getTicketAvailability(ticket, event);
              return (
                <div
                  key={ticket.id}
                  className="rounded-2xl p-6 bg-white dark:bg-[#122328] border border-[#E5CB90] dark:border-[#2F5965] shadow-xs flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90] dark:border-[#2F5965]">
                        <Ticket className="w-3.5 h-3.5 text-[#34A99D]" />
                        FREE
                      </span>
                      <StatusBadge status={avail.badgeStatus} label={avail.badgeLabel} />
                    </div>
                    <h3 className="text-lg font-bold text-main">{ticket.name}</h3>
                    <p className="text-sm text-muted mt-2 leading-relaxed">{ticket.description}</p>
                  </div>

                  <div className="pt-4 border-t border-theme space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        Capacity: {ticket.quantity}
                      </span>
                      <span>{ticket.endDate ? `Ends ${formatDate(ticket.endDate)}` : 'Open'}</span>
                    </div>

                    <button
                      type="button"
                      disabled={isClosed || avail.unavailable}
                      onClick={() => scrollToRegistration(ticket.id)}
                      className={`btn btn-md w-full ${avail.unavailable ? 'btn-secondary' : 'btn-primary'}`}
                    >
                      {avail.soldOut
                        ? 'Sold Out'
                        : avail.expired
                          ? 'Window Ended'
                          : avail.notStarted
                            ? 'Opens Soon'
                            : isClosed
                              ? 'Registration Closed'
                              : `Select ${ticket.name}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Embedded Dynamic Registration Form directly on Public Event Page */}
          <RegistrationFormPanel event={event} initialTicketId={selectedTicketId} />
        </div>
      </section>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report This Event"
        subtitle="Help keep EventPulse safe and accurate."
      >
        <form onSubmit={submitReport} className="space-y-4">
          <FormInput
            as="select"
            label="Reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            options={[
              'Inappropriate Content',
              'Misleading Information',
              'Spam or Scam',
              'Broken Venue/Link Details',
            ]}
          />
          <FormInput
            label="Your Email (Optional)"
            type="email"
            placeholder="you@example.com"
            value={reportEmail}
            onChange={(e) => setReportEmail(e.target.value)}
          />
          <FormInput
            as="textarea"
            rows={3}
            label="Details"
            required
            placeholder="Describe what needs review..."
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" className="btn btn-danger btn-sm">
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
