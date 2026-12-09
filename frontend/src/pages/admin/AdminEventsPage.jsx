import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Building2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { EVENT_CATEGORIES } from '../../data/eventTemplates';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import Pagination from '../../components/common/Pagination';
import { formatDate, getTicketTotals } from '../../utils/helpers';

export default function AdminEventsPage() {
  const { events, organizations, takeDownEvent } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [orgModal, setOrgModal] = useState(null);
  const [takedownTarget, setTakedownTarget] = useState(null);
  const pageSize = 8;

  const filtered = useMemo(() => {
    return events
      .filter((e) => (statusFilter === 'all' ? true : e.status === statusFilter))
      .filter((e) => (categoryFilter === 'all' ? true : e.category === categoryFilter))
      .filter((e) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          e.name.toLowerCase().includes(q) ||
          (e.organizerName || '').toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      });
  }, [events, statusFilter, categoryFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const confirmTakedown = async () => {
    if (!takedownTarget) return;
    await takeDownEvent(takedownTarget.id);
    toast.success(`Event "${takedownTarget.name}" taken down.`);
    setTakedownTarget(null);
  };

  const openOrgDetails = (orgId) => {
    const found = organizations.find((o) => o.id === orgId);
    if (found) setOrgModal(found);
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
            <p className="font-semibold text-main truncate max-w-[220px]">{row.name}</p>
            <p className="text-xs text-muted">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'organizerName',
      label: 'Organization',
      render: (row) => (
        <button
          type="button"
          onClick={() => openOrgDetails(row.orgId)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline cursor-pointer"
        >
          <Building2 className="w-3.5 h-3.5" />
          {row.organizerName}
        </button>
      ),
    },
    { key: 'date', label: 'Date', render: (row) => <span className="text-xs text-muted whitespace-nowrap">{formatDate(row.date)}</span> },
    {
      key: 'registrations',
      label: 'Registrations',
      render: (row) => {
        const { registeredSeats, totalCapacity } = getTicketTotals(row.tickets);
        return (
          <span className="text-xs font-semibold text-main">
            {registeredSeats} / {totalCapacity}
          </span>
        );
      },
    },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Link to={`/event/${row.slug}`} className="btn btn-outline btn-xs">
            Public Page
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          {row.status !== 'cancelled' && (
            <button type="button" onClick={() => setTakedownTarget(row)} className="btn btn-danger btn-xs">
              <Ban className="w-3.5 h-3.5" />
              Take Down
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">All Platform Events</h2>
        <p className="text-sm text-muted mt-0.5">
          Browse every organization event, inspect organizer details, and enforce platform policy.
        </p>
      </div>

      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search events or organizations..."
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
            { value: 'cancelled', label: 'Cancelled / Taken Down' },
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
      </div>

      <DataTable columns={columns} data={paginated} />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      <Modal
        open={Boolean(orgModal)}
        onClose={() => setOrgModal(null)}
        title={orgModal?.name || 'Organization'}
        subtitle={orgModal?.email}
      >
        {orgModal && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <img src={orgModal.logo} alt={orgModal.name} className="w-12 h-12 rounded-xl object-cover border border-theme" />
              <div>
                <StatusBadge status={orgModal.status} />
                <p className="text-xs text-muted mt-1">{orgModal.phone} • {orgModal.location}</p>
              </div>
            </div>
            <p className="text-muted leading-relaxed">{orgModal.description}</p>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(takedownTarget)}
        onClose={() => setTakedownTarget(null)}
        onConfirm={confirmTakedown}
        title="Take Down Event"
        description={`Taking down "${takedownTarget?.name}" will immediately cancel the event and close public registrations.`}
        confirmText="Take Down Event"
      />
    </div>
  );
}
