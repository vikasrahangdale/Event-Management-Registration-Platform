import { useMemo, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { exportToCSV } from '../../utils/csvExport';
import { formatDate } from '../../utils/helpers';

export default function AdminRegistrationsPage() {
  const { registrations, events } = useAppData();
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const pageSize = 10;

  const eventMap = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [events]);

  const filtered = useMemo(() => {
    return registrations
      .filter((r) => (eventFilter === 'all' ? true : r.eventId === eventFilter))
      .filter((r) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.registrationId.toLowerCase().includes(q)
        );
      });
  }, [registrations, eventFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportToCSV('platform-registrations.csv', filtered, [
      { key: 'registrationId', label: 'Registration ID' },
      { key: 'name', label: 'Participant Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'eventId', label: 'Event', accessor: (r) => eventMap[r.eventId]?.name || r.eventId },
      { key: 'ticketCategory', label: 'Ticket Tier' },
      { key: 'registeredAt', label: 'Date', accessor: (r) => formatDate(r.registeredAt) },
    ]);
    toast.success('Platform registrations exported');
  };

  const columns = [
    {
      key: 'registrationId',
      label: 'Reg ID',
      render: (row) => <span className="font-mono text-xs font-semibold text-[#34A99D] dark:text-[#E5CB90]">{row.registrationId}</span>,
    },
    { key: 'name', label: 'Participant', render: (row) => <span className="font-semibold text-main">{row.name}</span> },
    { key: 'email', label: 'Email', render: (row) => <span className="text-xs text-muted">{row.email}</span> },
    {
      key: 'eventId',
      label: 'Event',
      render: (row) => <span className="text-xs text-main truncate block max-w-[200px]">{eventMap[row.eventId]?.name || '—'}</span>,
    },
    {
      key: 'ticketCategory',
      label: 'Ticket',
      render: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90]/60 dark:border-[#2F5965]">
          {row.ticketCategory}
        </span>
      ),
    },
    { key: 'registeredAt', label: 'Date', render: (row) => <span className="text-xs text-muted">{formatDate(row.registeredAt)}</span> },
    {
      key: 'actions',
      label: 'Details',
      align: 'right',
      render: (row) => (
        <button type="button" onClick={() => setSelected(row)} className="btn btn-outline btn-xs">
          <Eye className="w-3.5 h-3.5" />
          Inspect
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main">Platform Registrations</h2>
          <p className="text-sm text-muted mt-0.5">
            Global audit log of attendee registrations across all hosted events.
          </p>
        </div>
        <button type="button" onClick={handleExport} className="btn btn-primary btn-sm">
          <Download className="w-4 h-4" />
          Export All CSV
        </button>
      </div>

      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search participant name, email, or registration ID..."
        />
        <FilterDropdown
          value={eventFilter}
          onChange={(v) => {
            setEventFilter(v);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Events' },
            ...events.map((e) => ({ value: e.id, label: e.name })),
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Registration Record'}
        subtitle={selected?.registrationId}
      >
        {selected && (
          <div className="space-y-3">
            {Object.entries(selected.responses || {}).map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl border border-theme flex justify-between gap-3 text-sm">
                <span className="text-muted">{k}</span>
                {v && typeof v === 'object' && v.dataUrl ? (
                  <a
                    href={v.dataUrl}
                    download={v.name || 'attachment'}
                    className="font-semibold text-[#34A99D] dark:text-[#E5CB90] hover:underline"
                  >
                    {v.name || 'Download file'}
                  </a>
                ) : (
                  <span className="font-semibold text-main">{Array.isArray(v) ? v.join(', ') : String(v || '—')}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
