import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import TicketManagerWorkspace from '../../components/events/TicketManagerWorkspace';
import FilterDropdown from '../../components/common/FilterDropdown';
import EmptyState from '../../components/common/EmptyState';

export default function TicketManagementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, updateEvent } = useAppData();

  const orgEvents = events.filter((e) => e.orgId === (user?.orgId || 'org-1'));
  const event = events.find((e) => e.id === id) || orgEvents[0];

  const [tickets, setTickets] = useState(event?.tickets || []);
  const [maxRegistrations, setMaxRegistrations] = useState(Number(event?.maxRegistrations || 0));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (event) {
      setTickets(event.tickets || []);
      setMaxRegistrations(Number(event.maxRegistrations || 0));
    }
  }, [event?.id]);

  if (!event) {
    return (
      <EmptyState
        title="No Events Found"
        description="Create an event first to manage ticket categories."
        action={
          <button type="button" onClick={() => navigate('/dashboard/events/create')} className="btn btn-primary btn-md">
            Create Event
          </button>
        }
      />
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateEvent(event.id, { tickets, maxRegistrations }, 'Updated ticket categories');
      toast.success('Ticket tiers & capacity saved!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main">Ticket Categories &amp; Capacity</h2>
          <p className="text-sm text-muted mt-0.5">
            Manage free ticket tiers, seat limits, and registration dates.
          </p>
        </div>

        <FilterDropdown
          value={event.id}
          onChange={(nextId) => navigate(`/dashboard/events/${nextId}/tickets`)}
          options={orgEvents.map((e) => ({ value: e.id, label: e.name }))}
          className="w-full sm:w-64"
        />
      </div>

      <TicketManagerWorkspace
        tickets={tickets}
        onChange={setTickets}
        maxRegistrations={maxRegistrations}
        onMaxRegistrationsChange={setMaxRegistrations}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
