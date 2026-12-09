import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Video } from 'lucide-react';
import { usePublicEvent } from '../../hooks/usePublicEvent';
import RegistrationFormPanel from '../../components/events/RegistrationFormPanel';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import { formatDate, formatTime } from '../../utils/helpers';

export default function EventRegistrationPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { event, loading } = usePublicEvent(slug);
  const initialTicketId = searchParams.get('ticket') || '';

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LoadingState message="Loading registration form..." />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Event Not Found"
          description="We could not locate the event you are trying to register for."
          action={
            <Link to="/" className="btn btn-primary btn-md">
              Explore Events
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <Link
        to={`/event/${event.slug}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-main"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Event Website
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="surface-card rounded-2xl overflow-hidden">
            <img src={event.banner} alt={event.name} className="w-full h-40 object-cover bg-[#458393]" />
            <div className="p-5 space-y-3">
              <span className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90] dark:border-[#2F5965]">
                {event.category}
              </span>
              <h1 className="text-lg font-bold text-main leading-snug">{event.name}</h1>
              <div className="space-y-2 text-xs text-muted pt-2 border-t border-theme">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#34A99D] shrink-0" />
                  <span>
                    {formatDate(event.date)} • {formatTime(event.startTime)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {event.mode === 'online' ? (
                    <Video className="w-4 h-4 text-[#34A99D] shrink-0" />
                  ) : (
                    <MapPin className="w-4 h-4 text-[#34A99D] shrink-0" />
                  )}
                  <span>{event.mode === 'online' ? 'Online Virtual Room' : event.venue}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <RegistrationFormPanel event={event} initialTicketId={initialTicketId} />
        </div>
      </div>
    </div>
  );
}
