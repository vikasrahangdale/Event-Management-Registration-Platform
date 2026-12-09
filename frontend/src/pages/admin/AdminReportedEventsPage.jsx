import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CheckCircle2, Eye, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import DataTable from '../../components/common/DataTable';
import FilterDropdown from '../../components/common/FilterDropdown';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/helpers';

export default function AdminReportedEventsPage() {
  const { reports, events, takeDownEvent, resolveReport } = useAppData();
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);

  const filtered = useMemo(() => {
    return reports.filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter));
  }, [reports, statusFilter]);

  const handleResolve = async (report) => {
    await resolveReport(report.id, 'resolved');
    toast.success('Report marked as resolved');
    setSelectedReport(null);
  };

  const handleTakeDown = async (report) => {
    await takeDownEvent(report.eventId, report.id);
    toast.success(`Event "${report.eventName}" taken down`);
    setSelectedReport(null);
  };

  const columns = [
    {
      key: 'eventName',
      label: 'Reported Event',
      render: (row) => (
        <div className="min-w-[180px]">
          <p className="font-semibold text-main">{row.eventName}</p>
          <p className="text-xs text-muted">{row.organizationName}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Report Reason',
      render: (row) => <span className="text-xs font-semibold text-rose-500">{row.reason}</span>,
    },
    {
      key: 'reporterEmail',
      label: 'Reporter',
      render: (row) => <span className="text-xs text-muted">{row.reporterEmail}</span>,
    },
    {
      key: 'reportedAt',
      label: 'Date',
      render: (row) => <span className="text-xs text-muted whitespace-nowrap">{formatDate(row.reportedAt)}</span>,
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
        <div className="flex items-center justify-end gap-1.5">
          <button type="button" onClick={() => setSelectedReport(row)} className="btn btn-outline btn-xs">
            <Eye className="w-3.5 h-3.5" />
            Review
          </button>
          {row.status === 'pending' && (
            <>
              <button type="button" onClick={() => handleResolve(row)} className="btn btn-primary btn-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Resolve
              </button>
              <button type="button" onClick={() => handleTakeDown(row)} className="btn btn-danger btn-xs">
                <Ban className="w-3.5 h-3.5" />
                Take Down
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const linkedEvent = selectedReport ? events.find((e) => e.id === selectedReport.eventId) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main">Reported Events Moderation</h2>
          <p className="text-sm text-muted mt-0.5">
            Review community reports, inspect flagged events, and take down policy violations.
          </p>
        </div>

        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Reports' },
            { value: 'pending', label: 'Pending Review' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'taken_down', label: 'Taken Down' },
          ]}
          className="w-full sm:w-48"
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyTitle="No reports found"
        emptyDescription="There are no moderation reports matching the selected status."
      />

      <Modal
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title="Moderation Report Details"
        subtitle={selectedReport?.eventName}
      >
        {selectedReport && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-rose-500">{selectedReport.reason}</span>
              <StatusBadge status={selectedReport.status} />
            </div>

            <div className="p-4 rounded-xl surface-elevated text-sm space-y-2">
              <p className="text-main leading-relaxed">{selectedReport.details}</p>
              <p className="text-xs text-muted">
                Reported by {selectedReport.reporterEmail} on {formatDate(selectedReport.reportedAt)}
              </p>
            </div>

            {linkedEvent && (
              <div className="p-4 rounded-xl border border-theme flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">Linked Event Status</p>
                  <p className="text-sm font-bold text-main">{linkedEvent.name}</p>
                </div>
                <Link to={`/event/${linkedEvent.slug}`} className="btn btn-outline btn-xs">
                  Inspect Page
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-theme">
              <button type="button" onClick={() => setSelectedReport(null)} className="btn btn-outline btn-sm">
                Close
              </button>
              <button type="button" onClick={() => handleResolve(selectedReport)} className="btn btn-primary btn-sm">
                <CheckCircle2 className="w-4 h-4" />
                Mark Resolved
              </button>
              <button type="button" onClick={() => handleTakeDown(selectedReport)} className="btn btn-danger btn-sm">
                <Ban className="w-4 h-4" />
                Take Down Event
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
