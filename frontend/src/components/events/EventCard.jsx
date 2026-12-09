import { Calendar, MapPin, Video, Users, Eye, Edit3, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { formatDate, formatTime, getTicketTotals } from '../../utils/helpers';

export default function EventCard({
  event,
  onEdit,
  onManage,
  onTogglePublish,
  onDelete,
  publicMode = false,
}) {
  const { totalCapacity, registeredSeats, percentage } = getTicketTotals(event.tickets);

  return (
    <div className="surface-card rounded-2xl overflow-hidden flex flex-col transition-colors duration-150 hover:border-[#34A99D] group">
      <div className="relative h-44 bg-[#458393] overflow-hidden">
        <img
          src={event.banner}
          alt={event.name}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FFF3C8]/95 text-[#17323A] border border-[#E5CB90] backdrop-blur-xs">
            {event.category}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={event.status} />
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-base font-semibold text-main line-clamp-2 leading-snug">{event.name}</h3>
        <p className="mt-2 text-sm text-muted line-clamp-2 leading-relaxed">{event.description}</p>

        <div className="mt-4 space-y-2 text-xs text-muted">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#34A99D] shrink-0" />
            <span className="truncate">
              {formatDate(event.date)} • {formatTime(event.startTime)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {event.mode === 'online' ? (
              <Video className="w-3.5 h-3.5 text-[#34A99D] shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#34A99D] shrink-0" />
            )}
            <span className="truncate">
              {event.mode === 'online' ? 'Online Virtual Event' : event.venue || 'Venue TBD'}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-theme">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-muted">
              <Users className="w-3.5 h-3.5" />
              {registeredSeats} / {totalCapacity} registered
            </span>
            <span className="font-medium text-main">{percentage}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#FFF3C8] dark:bg-[#2F5965]/50 overflow-hidden">
            <div className="h-full rounded-full bg-[#34A99D] transition-all" style={{ width: `${percentage}%` }} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {publicMode ? (
            <>
              <Link
                to={`/event/${event.slug}`}
                className="flex-1 text-center px-3.5 py-2 rounded-xl border border-theme hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] text-main text-xs font-medium transition"
              >
                View details
              </Link>
              <Link
                to={`/event/${event.slug}/register`}
                className="px-3.5 py-2 rounded-xl bg-[#34A99D] hover:bg-[#2A8F84] text-white text-xs font-semibold transition"
              >
                Register free
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onManage?.(event)}
                className="flex-1 px-3 py-2 rounded-xl bg-[#34A99D] hover:bg-[#2A8F84] text-white text-xs font-semibold transition cursor-pointer"
              >
                Manage event
              </button>
              <Link
                to={`/event/${event.slug}`}
                title="Preview public page"
                className="p-2 rounded-xl border border-theme text-muted hover:text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] transition"
              >
                <Eye className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => onEdit?.(event)}
                title="Edit event"
                className="p-2 rounded-xl border border-theme text-muted hover:text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] transition cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              {onTogglePublish && (
                <button
                  type="button"
                  onClick={() => onTogglePublish(event)}
                  className="px-2.5 py-2 rounded-xl border border-theme text-xs font-medium text-muted hover:text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] transition cursor-pointer"
                >
                  {event.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(event)}
                  title="Delete event"
                  className="p-2 rounded-xl border border-theme text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
