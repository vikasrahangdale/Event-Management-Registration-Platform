import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Ban,
  ClipboardList,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  LayoutTemplate,
  Lock,
  Percent,
  Ticket,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import EmptyState from '../../components/common/EmptyState';
import { exportToCSV } from '../../utils/csvExport';
import { formatDate, getTicketTotals } from '../../utils/helpers';
import { buildTicketQrPayload, generateQrDataUrl } from '../../utils/qrTicket';

export default function EventDetailDashboardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, registrations, updateEvent, deleteEvent } = useAppData();
  const { isDark } = useTheme();

  const orgEvents = events.filter((e) => e.orgId === (user?.orgId || 'org-1'));
  const event = events.find((e) => e.id === id) || orgEvents[0];

  const [search, setSearch] = useState('');
  const [ticketFilter, setTicketFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [participantQr, setParticipantQr] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const pageSize = 8;

  useEffect(() => {
    if (!selectedParticipant) {
      setParticipantQr('');
      return;
    }
    let mounted = true;
    generateQrDataUrl(buildTicketQrPayload(selectedParticipant))
      .then((url) => {
        if (mounted) setParticipantQr(url);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [selectedParticipant?.registrationId]);

  const eventParticipants = useMemo(
    () => (event ? registrations.filter((r) => r.eventId === event.id) : []),
    [registrations, event]
  );

  const filteredParticipants = useMemo(() => {
    return eventParticipants
      .filter((p) => (ticketFilter === 'all' ? true : p.ticketCategory === ticketFilter))
      .filter((p) => (!dateFilter ? true : (p.registeredAt || '').startsWith(dateFilter)))
      .filter((p) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          p.registrationId.toLowerCase().includes(q) ||
          (p.phone || '').toLowerCase().includes(q)
        );
      });
  }, [eventParticipants, ticketFilter, dateFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredParticipants.length / pageSize));
  const paginated = filteredParticipants.slice((page - 1) * pageSize, page * pageSize);

  const categoryChartData = useMemo(() => {
    if (!event) return [];
    return (event.tickets || []).map((t) => ({
      name: t.name,
      registered: Number(t.registered || 0),
      capacity: Number(t.quantity || 0),
    }));
  }, [event]);

  const timelineData = useMemo(() => {
    const grouped = {};
    eventParticipants.forEach((p) => {
      const day = (p.registeredAt || '').split('T')[0] || 'Unknown';
      grouped[day] = (grouped[day] || 0) + 1;
    });
    const entries = Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date: formatDate(date, { month: 'short', day: 'numeric' }), registrations: count }));
    return entries.length > 0 ? entries : [{ date: 'Today', registrations: 0 }];
  }, [eventParticipants]);

  if (!event) {
    return (
      <EmptyState
        title="Event Not Found"
        description="Select or create an event to view its analytics and participants."
        action={
          <button type="button" onClick={() => navigate('/dashboard/events')} className="btn btn-primary btn-sm">
            Back to Events
          </button>
        }
      />
    );
  }

  const { totalCapacity, registeredSeats, remainingSeats, percentage } = getTicketTotals(event.tickets);

  const handleExportCsv = () => {
    if (filteredParticipants.length === 0) {
      toast.error('No participants matching current filters to export.');
      return;
    }
    exportToCSV(
      `${event.slug}-participants.csv`,
      filteredParticipants,
      [
        { key: 'registrationId', label: 'Registration ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'ticketCategory', label: 'Ticket Category' },
        { key: 'registeredAt', label: 'Registration Date', accessor: (r) => formatDate(r.registeredAt) },
      ]
    );
    toast.success(`Exported ${filteredParticipants.length} participants to CSV`);
  };

  const columns = [
    {
      key: 'registrationId',
      label: 'Registration ID',
      render: (row) => <span className="font-mono text-xs font-semibold text-[#34A99D] dark:text-[#E5CB90]">{row.registrationId}</span>,
    },
    {
      key: 'name',
      label: 'Name',
      render: (row) => <span className="font-semibold text-main">{row.name}</span>,
    },
    { key: 'email', label: 'Email', render: (row) => <span className="text-xs text-muted">{row.email}</span> },
    { key: 'phone', label: 'Phone', render: (row) => <span className="text-xs text-muted">{row.phone || '—'}</span> },
    {
      key: 'ticketCategory',
      label: 'Ticket Category',
      render: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90]/60 dark:border-[#2F5965]">
          {row.ticketCategory}
        </span>
      ),
    },
    {
      key: 'registeredAt',
      label: 'Registered On',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.registeredAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          className="btn btn-outline btn-xs"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedParticipant(row);
          }}
        >
          <Eye className="w-3.5 h-3.5" />
          View
        </button>
      ),
    },
  ];

  const axisColor = isDark ? '#B9CED3' : '#458393';
  const gridColor = isDark ? '#2F5965' : '#E6D3A3';
  const tooltipStyle = {
    backgroundColor: isDark ? '#183037' : '#FFFFFF',
    borderColor: isDark ? '#2F5965' : '#E5CB90',
    borderRadius: '12px',
    color: isDark ? '#FFF3C8' : '#17323A',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Event Control Header */}
      <div className="surface-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <img
            src={event.logo}
            alt={event.name}
            className="w-12 h-12 rounded-2xl object-cover border border-theme shrink-0 bg-[#458393]"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-main truncate">{event.name}</h2>
              <StatusBadge status={event.status} />
            </div>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              {formatDate(event.date)} • {event.category} • {event.mode === 'online' ? 'Online' : event.venue}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            value={event.id}
            onChange={(nextId) => navigate(`/dashboard/events/${nextId}/participants`)}
            options={orgEvents.map((e) => ({ value: e.id, label: e.name }))}
            className="w-full sm:w-52"
          />
          <button type="button" onClick={() => navigate(`/dashboard/events/${event.id}/edit`)} className="btn btn-outline btn-xs">
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </button>
          <button type="button" onClick={() => navigate(`/dashboard/events/${event.id}/landing-page`)} className="btn btn-outline btn-xs">
            <LayoutTemplate className="w-3.5 h-3.5" />
            Landing Page
          </button>
          <button type="button" onClick={() => navigate(`/dashboard/events/${event.id}/registration-form`)} className="btn btn-outline btn-xs">
            <ClipboardList className="w-3.5 h-3.5" />
            Form
          </button>
          <button type="button" onClick={() => navigate(`/dashboard/events/${event.id}/tickets`)} className="btn btn-outline btn-xs">
            <Ticket className="w-3.5 h-3.5" />
            Tickets
          </button>
          <button
            type="button"
            onClick={async () => {
              const nextStatus = event.status === 'published' ? 'draft' : 'published';
              await updateEvent(event.id, { status: nextStatus }, `Changed status to ${nextStatus}`);
              toast.success(nextStatus === 'published' ? 'Event published' : 'Event unpublished');
            }}
            className="btn btn-outline btn-xs"
          >
            <Globe className="w-3.5 h-3.5" />
            {event.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={async () => {
              const nextClosed = !event.registrationClosed;
              await updateEvent(
                event.id,
                { registrationClosed: nextClosed, status: nextClosed ? 'closed' : 'published' },
                nextClosed ? 'Closed registrations' : 'Reopened registrations'
              );
              toast.success(nextClosed ? 'Registrations closed' : 'Registrations reopened');
            }}
            className="btn btn-outline btn-xs"
          >
            {event.registrationClosed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {event.registrationClosed ? 'Reopen Reg' : 'Close Reg'}
          </button>
          {event.status !== 'cancelled' && (
            <button
              type="button"
              onClick={async () => {
                await updateEvent(event.id, { status: 'cancelled', registrationClosed: true }, 'Cancelled event');
                toast.success('Event cancelled');
              }}
              className="btn btn-outline btn-xs text-amber-600"
            >
              <Ban className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="btn btn-outline btn-xs text-rose-500"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
          <Link to={`/event/${event.slug}`} className="btn btn-primary btn-xs">
            Public Site
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Per-event Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Registrations" value={registeredSeats} icon={Users} accent="teal" />
        <StatCard title="Total Capacity" value={totalCapacity} icon={Ticket} accent="navy" />
        <StatCard title="Remaining Seats" value={remainingSeats} icon={Users} accent="slate" />
        <StatCard title="Fill Rate" value={`${percentage}%`} icon={Percent} accent="teal" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registrations Over Time</h3>
          <p className="text-xs text-muted mb-4">Daily recorded attendee submissions</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="registrations" stroke="#34A99D" fill="#34A99D" fillOpacity={0.25} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Category-Wise Registrations</h3>
          <p className="text-xs text-muted mb-4">Claimed seats vs total capacity per ticket tier</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="registered" name="Registered" fill="#34A99D" radius={[6, 6, 0, 0]} />
                <Bar dataKey="capacity" name="Capacity" fill="#E5CB90" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Participant Management Table */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-main">
              Participants ({filteredParticipants.length})
            </h3>
            <p className="text-xs text-muted">
              Search, filter by ticket category or date, inspect responses, and export CSV.
            </p>
          </div>
          <button type="button" onClick={handleExportCsv} className="btn btn-primary btn-sm">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by ID, name, email, or phone..."
          />
          <FilterDropdown
            value={ticketFilter}
            onChange={(v) => {
              setTicketFilter(v);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All Ticket Categories' },
              ...(event.tickets || []).map((t) => ({ value: t.name, label: t.name })),
            ]}
          />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#1D3840] border border-theme text-main"
            aria-label="Filter by registration date"
          />
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          onRowClick={setSelectedParticipant}
          emptyTitle="No matching participants"
          emptyDescription="Share your public registration URL to start collecting registrations."
        />

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={filteredParticipants.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* Participant Details Modal */}
      <Modal
        open={Boolean(selectedParticipant)}
        onClose={() => setSelectedParticipant(null)}
        title={selectedParticipant?.name || 'Participant Details'}
        subtitle={`Registration ID: ${selectedParticipant?.registrationId || ''}`}
      >
        {selectedParticipant && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl surface-elevated text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-4 flex-1">
                <div>
                  <p className="text-muted">Ticket Category</p>
                  <p className="font-bold text-main mt-0.5">{selectedParticipant.ticketCategory}</p>
                </div>
                <div>
                  <p className="text-muted">Registered On</p>
                  <p className="font-bold text-main mt-0.5">{formatDate(selectedParticipant.registeredAt)}</p>
                </div>
              </div>
              {participantQr && (
                <div className="p-2 rounded-xl bg-white border border-[#E5CB90] shrink-0 self-start sm:self-center">
                  <img
                    src={participantQr}
                    alt={`QR ticket for ${selectedParticipant.registrationId}`}
                    className="w-20 h-20 object-contain"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
                Submitted Form Responses
              </h4>
              {Object.entries(selectedParticipant.responses || {}).map(([key, val]) => (
                <div key={key} className="p-3 rounded-xl border border-theme flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                  <span className="text-muted font-medium">{key}</span>
                  {val && typeof val === 'object' && val.dataUrl ? (
                    <a
                      href={val.dataUrl}
                      download={val.name || 'attachment'}
                      className="text-[#34A99D] dark:text-[#E5CB90] font-semibold hover:underline break-words"
                    >
                      {val.name || 'Download file'}
                    </a>
                  ) : (
                    <span className="text-main font-semibold break-words">
                      {Array.isArray(val) ? val.join(', ') : String(val || '—')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          await deleteEvent(event.id);
          toast.success('Event deleted');
          navigate('/dashboard/events');
        }}
        title="Delete Event"
        description={`Delete "${event.name}" and all associated registration records?`}
        confirmText="Delete Event"
      />
    </div>
  );
}
