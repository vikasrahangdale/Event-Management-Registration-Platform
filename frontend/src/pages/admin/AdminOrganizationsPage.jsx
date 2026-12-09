import { useMemo, useState } from 'react';
import { Eye, Power, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { formatDate, getTicketTotals } from '../../utils/helpers';

export default function AdminOrganizationsPage() {
  const { organizations, events, toggleOrganizationStatus } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const pageSize = 8;

  const enriched = useMemo(() => {
    return organizations.map((org) => {
      const orgEvents = events.filter((e) => e.orgId === org.id);
      const totalRegs = orgEvents.reduce(
        (sum, e) => sum + getTicketTotals(e.tickets).registeredSeats,
        0
      );
      return {
        ...org,
        totalEvents: orgEvents.length,
        totalRegistrations: totalRegs,
      };
    });
  }, [organizations, events]);

  const filtered = useMemo(() => {
    return enriched
      .filter((o) => (statusFilter === 'all' ? true : o.status === statusFilter))
      .filter((o) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return o.name.toLowerCase().includes(q) || o.email.toLowerCase().includes(q);
      });
  }, [enriched, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleToggleStatus = async (org) => {
    const nextStatus = org.status === 'active' ? 'inactive' : 'active';
    await toggleOrganizationStatus(org.id, nextStatus);
    toast.success(`${org.name} is now ${nextStatus}`);
    if (selectedOrg?.id === org.id) {
      setSelectedOrg({ ...org, status: nextStatus });
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Organization',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={row.logo}
            alt={row.name}
            className="w-9 h-9 rounded-xl object-cover border border-theme shrink-0 bg-[#458393]"
          />
          <div className="min-w-0">
            <p className="font-semibold text-main truncate">{row.name}</p>
            <p className="text-xs text-muted truncate">{row.location || 'Global'}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: (row) => <span className="text-xs text-muted">{row.email}</span> },
    { key: 'phone', label: 'Phone', render: (row) => <span className="text-xs text-muted whitespace-nowrap">{row.phone}</span> },
    { key: 'totalEvents', label: 'Events', render: (row) => <span className="font-semibold text-main">{row.totalEvents}</span> },
    { key: 'totalRegistrations', label: 'Registrations', render: (row) => <span className="font-semibold text-main">{row.totalRegistrations}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'createdAt', label: 'Created', render: (row) => <span className="text-xs text-muted whitespace-nowrap">{formatDate(row.createdAt)}</span> },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button type="button" onClick={() => setSelectedOrg(row)} className="btn btn-outline btn-xs">
            <Eye className="w-3.5 h-3.5" />
            View
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            className={`btn btn-xs ${row.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
          >
            {row.status === 'active' ? <Power className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            {row.status === 'active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Organizations Management</h2>
        <p className="text-sm text-muted mt-0.5">
          Inspect organizer profiles, event counts, and activate or deactivate organization accounts.
        </p>
      </div>

      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search organizations by name or email..."
        />
        <FilterDropdown
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Account Statuses' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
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
        open={Boolean(selectedOrg)}
        onClose={() => setSelectedOrg(null)}
        title={selectedOrg?.name || 'Organization Details'}
        subtitle={`Created ${formatDate(selectedOrg?.createdAt)}`}
      >
        {selectedOrg && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={selectedOrg.logo}
                alt={selectedOrg.name}
                className="w-14 h-14 rounded-2xl object-cover border border-theme"
              />
              <div>
                <StatusBadge status={selectedOrg.status} />
                <p className="text-sm text-muted mt-1">{selectedOrg.email} • {selectedOrg.phone}</p>
              </div>
            </div>

            <p className="text-sm text-main leading-relaxed p-4 rounded-xl surface-elevated">
              {selectedOrg.description}
            </p>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl border border-theme">
                <p className="text-xs text-muted">Total Events</p>
                <p className="text-xl font-bold text-main mt-0.5">{selectedOrg.totalEvents}</p>
              </div>
              <div className="p-3 rounded-xl border border-theme">
                <p className="text-xs text-muted">Total Registrations</p>
                <p className="text-xl font-bold text-[#34A99D] dark:text-[#E5CB90] mt-0.5">
                  {selectedOrg.totalRegistrations}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedOrg)}
                className={`btn btn-sm ${selectedOrg.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
              >
                {selectedOrg.status === 'active' ? 'Deactivate Organization' : 'Activate Organization'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
