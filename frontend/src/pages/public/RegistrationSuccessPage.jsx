import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Download, MapPin, Ticket, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { eventService } from '../../services/eventService';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import { formatDate, formatTime } from '../../utils/helpers';
import {
  buildTicketPassSvg,
  buildTicketQrPayload,
  generateQrDataUrl,
  generateQrSvgParts,
} from '../../utils/qrTicket';

export default function RegistrationSuccessPage() {
  const { registrationId } = useParams();
  const { registrations, events } = useAppData();

  const cachedReg = registrations.find((r) => r.registrationId === registrationId) || null;
  const cachedEvent = events.find((e) => e.id === cachedReg?.eventId) || null;

  const [record, setRecord] = useState(
    cachedReg && cachedEvent ? { registration: cachedReg, event: cachedEvent } : null
  );
  const [loading, setLoading] = useState(!(cachedReg && cachedEvent));
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    if (cachedReg && cachedEvent) {
      setRecord({ registration: cachedReg, event: cachedEvent });
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    eventService
      .getRegistrationConfirmation(registrationId)
      .then((data) => {
        if (active) setRecord(data);
      })
      .catch(() => {
        if (active) setRecord(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [registrationId, cachedReg, cachedEvent]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <LoadingState message="Loading confirmation pass..." />
      </div>
    );
  }

  const registration = record?.registration;
  const event = record?.event;

  useEffect(() => {
    if (!registration) return;
    let mounted = true;
    generateQrDataUrl(buildTicketQrPayload(registration))
      .then((url) => {
        if (mounted) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [registration?.registrationId]);

  if (!registration || !event) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <EmptyState
          title="Registration Record Not Found"
          description="We could not locate this registration confirmation ID."
          action={
            <Link to="/" className="btn btn-primary btn-md">
              Explore Events
            </Link>
          }
        />
      </div>
    );
  }

  const handleDownloadTicket = async () => {
    const qrSvgParts = await generateQrSvgParts(buildTicketQrPayload(registration)).catch(() => null);
    const svgPass = buildTicketPassSvg({ registration, event, qrSvgParts });

    const blob = new Blob([svgPass], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ticket-${registration.registrationId}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Event ticket pass downloaded!');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="surface-card rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF3C8] dark:bg-[#1D3840] border border-[#E5CB90] dark:border-[#2F5965] text-[#34A99D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#34A99D]/12 text-[#34A99D]">
            Registration Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-main">You&apos;re on the guest list!</h1>
          <p className="text-sm text-muted">
            Save your unique registration ID below or download your digital pass.
          </p>
        </div>

        {/* Ticket Pass Card */}
        <div className="rounded-2xl border border-[#E5CB90] bg-[#458393] text-[#FFF3C8] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#FFF3C8]/25">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#E5CB90]">Unique Registration ID</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-white mt-1">{registration.registrationId}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF3C8] text-[#17323A] border border-[#E5CB90] text-xs font-semibold w-fit">
              <Ticket className="w-4 h-4 text-[#34A99D]" />
              {registration.ticketCategory} (FREE)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center text-sm">
            <div className="sm:col-span-4">
              <p className="text-xs text-[#FFF3C8]/75">Participant</p>
              <p className="font-semibold text-white mt-0.5">{registration.name}</p>
              <p className="text-xs text-[#FFF3C8]/80 mt-0.5">{registration.email}</p>
            </div>
            <div className="sm:col-span-5">
              <p className="text-xs text-[#FFF3C8]/75">Event</p>
              <p className="font-semibold text-white mt-0.5">{event.name}</p>
              <div className="flex items-center gap-1.5 text-xs text-[#FFF3C8]/90 mt-1">
                <Calendar className="w-3.5 h-3.5 text-[#E5CB90]" />
                {formatDate(event.date)} • {formatTime(event.startTime)}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#FFF3C8]/90 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#E5CB90]" />
                {event.mode === 'online' ? 'Online Virtual Room' : event.venue}
              </div>
            </div>
            <div className="sm:col-span-3 flex sm:justify-end">
              {qrUrl && (
                <div className="p-2 rounded-xl bg-white border border-[#E5CB90] text-center shrink-0">
                  <img
                    src={qrUrl}
                    alt={`QR pass for ${registration.registrationId}`}
                    className="w-24 h-24 object-contain"
                  />
                  <p className="text-[10px] font-semibold text-[#458393] mt-1">QR Pass</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button type="button" onClick={handleDownloadTicket} className="btn btn-primary btn-lg w-full sm:w-auto">
            <Download className="w-4 h-4" />
            Download Ticket Pass
          </button>
          <Link to={`/event/${event.slug}`} className="btn btn-outline btn-lg w-full sm:w-auto">
            Return to Event Page
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
