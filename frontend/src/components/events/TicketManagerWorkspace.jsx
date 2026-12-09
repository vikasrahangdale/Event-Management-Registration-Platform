import { useState } from 'react';
import { Loader2, Plus, Ticket, Trash2, Users } from 'lucide-react';
import FormInput from '../common/FormInput';
import StatusBadge from '../common/StatusBadge';
import Modal from '../common/Modal';
import { generateId, getTicketTotals } from '../../utils/helpers';

const EMPTY_TICKET_FORM = {
  name: 'General',
  description: 'Free admission pass for attendees.',
  quantity: 100,
  maxPerRegistration: 2,
  startDate: '2026-10-01',
  endDate: '2026-12-31',
};

function CapacitySummary({ tickets }) {
  const { totalCapacity, registeredSeats, remainingSeats, percentage } = getTicketTotals(tickets);

  const metrics = [
    { label: 'Total capacity', value: totalCapacity, tone: 'text-main' },
    { label: 'Registered seats', value: registeredSeats, tone: 'text-[#34A99D]' },
    { label: 'Remaining seats', value: remainingSeats, tone: 'text-main' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="p-4 rounded-xl border border-theme surface-elevated">
            <p className="text-xs text-muted">{metric.label}</p>
            <p className={`text-2xl font-semibold mt-1 ${metric.tone}`}>{metric.value}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-muted">Registration progress</span>
          <span className="font-medium text-main">{percentage}% filled</span>
        </div>
        <div className="h-2 rounded-full bg-[#FFF3C8] dark:bg-[#2F5965]/50 overflow-hidden">
          <div
            className="h-full bg-[#34A99D] rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function TicketTierCard({ ticket, onEdit, onDelete }) {
  const registered = Number(ticket.registered || 0);
  const capacity = Number(ticket.quantity || 0);
  const remaining = Math.max(0, capacity - registered);
  const fillPercent = capacity > 0 ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;
  const isSoldOut = remaining === 0;

  return (
    <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90] dark:border-[#2F5965]">
            <Ticket className="w-3.5 h-3.5" />
            Free Pass
          </span>
          <StatusBadge
            status={isSoldOut ? 'sold_out' : 'open'}
            label={isSoldOut ? 'Sold Out' : `${remaining} left`}
          />
        </div>

        <div>
          <h4 className="text-base font-semibold text-main">{ticket.name}</h4>
          <p className="text-sm text-muted mt-1 leading-relaxed">{ticket.description}</p>
        </div>

        <div className="text-xs text-muted space-y-1.5 pt-3 border-t border-theme">
          <div className="flex justify-between">
            <span>Max per registration</span>
            <span className="font-medium text-main">{ticket.maxPerRegistration || 1}</span>
          </div>
          <div className="flex justify-between">
            <span>Registration window</span>
            <span className="font-medium text-main">
              {ticket.startDate} to {ticket.endDate}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 text-muted">
              <Users className="w-3.5 h-3.5" /> {registered} / {capacity}
            </span>
            <span className="font-medium text-main">{fillPercent}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#FFF3C8] dark:bg-[#2F5965]/50 overflow-hidden">
            <div
              className={`h-full rounded-full ${isSoldOut ? 'bg-rose-500' : 'bg-[#34A99D]'}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-theme">
        <button type="button" onClick={() => onEdit(ticket)} className="btn btn-outline btn-xs flex-1">
          Edit ticket
        </button>
        <button
          type="button"
          onClick={() => onDelete(ticket.id)}
          aria-label={`Delete ${ticket.name}`}
          className="p-2 rounded-lg border border-theme text-rose-500 hover:bg-rose-500/10 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function TicketManagerWorkspace({
  tickets = [],
  onChange,
  maxRegistrations = 0,
  onMaxRegistrationsChange,
  onSave,
  saving = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [formState, setFormState] = useState(EMPTY_TICKET_FORM);

  function openCreateModal() {
    setEditingTicket(null);
    setFormState(EMPTY_TICKET_FORM);
    setModalOpen(true);
  }

  function openEditModal(ticket) {
    setEditingTicket(ticket);
    setFormState({
      name: ticket.name,
      description: ticket.description || '',
      quantity: ticket.quantity,
      maxPerRegistration: ticket.maxPerRegistration || 1,
      startDate: ticket.startDate || '',
      endDate: ticket.endDate || '',
    });
    setModalOpen(true);
  }

  function handleSaveTicket(e) {
    e.preventDefault();
    const quantity = Math.max(1, Number(formState.quantity || 1));
    const maxPerRegistration = Math.max(1, Number(formState.maxPerRegistration || 1));

    if (editingTicket) {
      const updated = tickets.map((t) =>
        t.id === editingTicket.id
          ? {
            ...t,
            ...formState,
            quantity: Math.max(quantity, Number(t.registered || 0)),
            maxPerRegistration,
            price: 0,
          }
          : t
      );
      onChange(updated);
    } else {
      const created = {
        id: generateId('tkt'),
        ...formState,
        quantity,
        registered: 0,
        maxPerRegistration,
        price: 0,
      };
      onChange([...tickets, created]);
    }

    setModalOpen(false);
  }

  function handleDeleteTicket(id) {
    onChange(tickets.filter((t) => t.id !== id));
  }

  function updateFormField(key, value) {
    setFormState((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-main">Ticket categories &amp; capacity</h3>
            <p className="text-sm text-muted mt-0.5">
              Configure free admission passes such as General, Student Pass, and VIP.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openCreateModal} className="btn btn-outline btn-sm">
              <Plus className="w-4 h-4" />
              Add ticket tier
            </button>
            {onSave && (
              <button type="button" onClick={onSave} disabled={saving} className="btn btn-primary btn-sm">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save tickets
              </button>
            )}
          </div>
        </div>

        <CapacitySummary tickets={tickets} />

        {onMaxRegistrationsChange && (
          <div className="pt-4 border-t border-theme grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <FormInput
              type="number"
              min={0}
              label="Maximum event registration limit (optional)"
              placeholder="0 = sum of all ticket quantities"
              value={maxRegistrations}
              onChange={(e) => onMaxRegistrationsChange(Math.max(0, Number(e.target.value || 0)))}
              helpText="Stops registrations automatically once total event signups reach this cap (leave 0 for no separate cap)."
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tickets.map((ticket) => (
          <TicketTierCard
            key={ticket.id}
            ticket={ticket}
            onEdit={openEditModal}
            onDelete={handleDeleteTicket}
          />
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTicket ? 'Edit ticket category' : 'Add ticket category'}
        subtitle="All event tickets are free for participants."
      >
        <form onSubmit={handleSaveTicket} className="space-y-4">
          <FormInput
            label="Ticket name"
            placeholder="General, Student Pass, or VIP"
            required
            value={formState.name}
            onChange={(e) => updateFormField('name', e.target.value)}
          />
          <FormInput
            as="textarea"
            rows={2}
            label="Description"
            value={formState.description}
            onChange={(e) => updateFormField('description', e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              type="number"
              label="Total capacity"
              min={1}
              required
              value={formState.quantity}
              onChange={(e) => updateFormField('quantity', e.target.value)}
            />
            <FormInput
              type="number"
              label="Max per registration"
              min={1}
              required
              value={formState.maxPerRegistration}
              onChange={(e) => updateFormField('maxPerRegistration', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              type="date"
              label="Registration starts"
              value={formState.startDate}
              onChange={(e) => updateFormField('startDate', e.target.value)}
            />
            <FormInput
              type="date"
              label="Registration ends"
              value={formState.endDate}
              onChange={(e) => updateFormField('endDate', e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              {editingTicket ? 'Save changes' : 'Add ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
