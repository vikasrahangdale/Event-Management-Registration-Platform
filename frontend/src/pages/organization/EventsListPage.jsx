import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  PlusCircle,
  Eye,
  Edit3,
  Trash2,
  Lock,
  Unlock,
  Ban,
  Globe,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { EVENT_CATEGORIES } from '../../data/eventTemplates';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import EmptyState from '../../components/common/EmptyState';
import EventCard from '../../components/events/EventCard';
import { formatDate, formatTime, getTicketTotals } from '../../utils/helpers';

export default function EventsListPage() {
  const { user } = useAuth();
  const { events, updateEvent, deleteEvent } = useAppData();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('grid'); // grid | table
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-asc');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [deleteTarget, setDeleteTarget] = useState(null);

  const orgEvents = useMemo(
    () => events.filter((e) => e.orgId === (user?.orgId || 'org-1')),
    [events, user]
  );

  const filtered = useMemo(() => {
    const list = orgEvents
      .filter((e) => (statusFilter === 'all' ? true : e.status === statusFilter))
      .filter((e) => (categoryFilter === 'all' ? true : e.category === categoryFilter))
      .filter((e) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q) || (e.venue || '').toLowerCase().includes(q);
      });

    list.sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'regs-desc') {
        return getTicketTotals(b.tickets).registeredSeats - getTicketTotals(a.tickets).registeredSeats;
      }
      if (sortBy === 'date-desc') return (b.date || '').localeCompare(a.date || '');
      return (a.date || '').localeCompare(b.date || '');
    });

    return list;
  }, [orgEvents, statusFilter, categoryFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleTogglePublish = async (event) => {
    const nextStatus = event.status === 'published' ? 'draft' : 'published';
    await updateEvent(event.id, { status: nextStatus }, `Changed status to ${nextStatus}`);
    toast.success(`Event ${nextStatus === 'published' ? 'published' : 'moved to draft'}`);
  };

  const handleToggleCloseReg = async (event) => {
    const nextClosed = !event.registrationClosed;
    await updateEvent(
      event.id,
      { registrationClosed: nextClosed, status: nextClosed ? 'closed' : 'published' },
      nextClosed ? 'Closed registrations' : 'Reopened registrations'
    );
    toast.success(nextClosed ? 'Registration closed' : 'Registration reopened');
  };

  const handleCancelEvent = async (event) => {
    await updateEvent(
      event.id,
      { status: 'cancelled', registrationClosed: true },
      'Cancelled event'
    );
    toast.success('Event marked as cancelled');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteEvent(deleteTarget.id);
    toast.success('Event deleted');
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Event',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={row.banner}
            alt={row.name}
            className="w-12 h-9 rounded-lg object-cover border border-theme shrink-0 bg-[#458393]"
          />
          <div className="min-w-0">
            <Link
              to={`/dashboard/events/${row.id}`}
              className="font-semibold text-main hover:text-[#34A99D] dark:hover:text-[#E5CB90] block truncate max-w-[230px]"
            >
              {row.name}
            </Link>
            <span className="text-xs text-muted">{row.category}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date & Time',
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <p className="font-medium text-main">{formatDate(row.date)}</p>
          <p className="text-muted">{formatTime(row.startTime)}</p>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => (
        <span className="text-xs text-muted block max-w-[180px] truncate">
          {row.mode === 'online' ? 'Online Virtual' : row.venue || 'TBD'}
        </span>
      ),
    },
    {
      key: 'capacity',
      label: 'Registrations',
      render: (row) => {
        const { totalCapacity, registeredSeats } = getTicketTotals(row.tickets);
        return (
          <span className="text-xs font-semibold text-main whitespace-nowrap">
            {registeredSeats} / {totalCapacity}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/event/${row.slug}`}
            title="Preview public page"
            className="p-1.5 rounded-lg border border-theme text-muted hover:text-main"
          >
            <Eye className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => navigate(`/dashboard/events/${row.id}/edit`)}
            title="Edit event"
            className="p-1.5 rounded-lg border border-theme text-muted hover:text-main cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleTogglePublish(row)}
            title={row.status === 'published' ? 'Unpublish' : 'Publish'}
            className="p-1.5 rounded-lg border border-theme text-muted hover:text-main cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleToggleCloseReg(row)}
            title={row.registrationClosed ? 'Reopen registration' : 'Close registration'}
            className="p-1.5 rounded-lg border border-theme text-muted hover:text-main cursor-pointer"
          >
            {row.registrationClosed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => handleCancelEvent(row)}
            title="Cancel event"
            className="p-1.5 rounded-lg border border-theme text-amber-500 hover:bg-amber-500/10 cursor-pointer"
          >
            <Ban className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            title="Delete event"
            className="p-1.5 rounded-lg border border-theme text-rose-500 hover:bg-rose-500/10 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main">Events Management</h2>
          <p className="text-sm text-muted mt-0.5">
            Create, edit, publish, and monitor every event experience.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl border border-theme surface-card">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#34A99D] text-white' : 'text-muted hover:text-main'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'table' ? 'bg-[#34A99D] text-white' : 'text-muted hover:text-main'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard/events/create')}
            className="btn btn-primary btn-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Create Event
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search events by name or venue..."
        />
        <FilterDropdown
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'published', label: 'Published' },
            { value: 'draft', label: 'Draft' },
            { value: 'closed', label: 'Closed' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
        />
        <FilterDropdown
          value={categoryFilter}
          onChange={(v) => {
            setCategoryFilter(v);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Categories' },
            ...EVENT_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
        <FilterDropdown
          value={sortBy}
          onChange={setSortBy}
          options={[
            { value: 'date-asc', label: 'Date (Soonest First)' },
            { value: 'date-desc', label: 'Date (Latest First)' },
            { value: 'name-asc', label: 'Name (A–Z)' },
            { value: 'regs-desc', label: 'Most Registrations' },
          ]}
        />
      </div>

      {/* Grid or Table */}
      {paginated.length === 0 ? (
        <EmptyState
          title="No events match your filters"
          description="Create your first event or adjust the search and status filters."
          action={
            <button type="button" onClick={() => navigate('/dashboard/events/create')} className="btn btn-primary btn-sm">
              Create Event
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginated.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onManage={(e) => navigate(`/dashboard/events/${e.id}`)}
              onEdit={(e) => navigate(`/dashboard/events/${e.id}/edit`)}
              onTogglePublish={handleTogglePublish}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <DataTable columns={columns} data={paginated} />
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Event"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete Event"
      />
    </div>
  );
}
