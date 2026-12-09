import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FileText, Loader2, Ticket, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../common/FormInput';
import StatusBadge from '../common/StatusBadge';
import { useAppData } from '../../context/AppDataContext';
import { formatDate, getTicketTotals, readFileAsDataURL } from '../../utils/helpers';

export function getTicketAvailability(ticket, event, today = new Date().toISOString().split('T')[0]) {
  const remaining = Math.max(0, Number(ticket.quantity || 0) - Number(ticket.registered || 0));
  const soldOut = remaining === 0;
  const notStarted = Boolean(ticket.startDate && today < ticket.startDate);
  const expired = Boolean(ticket.endDate && today > ticket.endDate);
  const { registeredSeats } = getTicketTotals(event?.tickets || []);
  const eventMaxReached = Number(event?.maxRegistrations) > 0 && registeredSeats >= Number(event.maxRegistrations);
  const unavailable = soldOut || notStarted || expired || eventMaxReached;

  let badgeStatus = 'open';
  let badgeLabel = `${remaining} left`;
  if (soldOut || eventMaxReached) {
    badgeStatus = 'sold_out';
    badgeLabel = eventMaxReached && !soldOut ? 'Event Full' : 'Sold Out';
  } else if (expired) {
    badgeStatus = 'closed';
    badgeLabel = 'Ended';
  } else if (notStarted) {
    badgeStatus = 'pending';
    badgeLabel = `Opens ${formatDate(ticket.startDate)}`;
  }

  return { remaining, soldOut, notStarted, expired, eventMaxReached, unavailable, badgeStatus, badgeLabel };
}

export default function RegistrationFormPanel({ event, initialTicketId = '', className = '' }) {
  const navigate = useNavigate();
  const { registerParticipant } = useAppData();

  const [selectedTicketId, setSelectedTicketId] = useState(initialTicketId);
  const [responses, setResponses] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialTicketId) {
      setSelectedTicketId(initialTicketId);
      return;
    }
    if (!event || selectedTicketId) return;
    const available = event.tickets?.find((t) => !getTicketAvailability(t, event).unavailable);
    setSelectedTicketId(available?.id || event.tickets?.[0]?.id || '');
  }, [event, initialTicketId, selectedTicketId]);

  if (!event) return null;

  const formFields = event.formFields || [];
  const selectedTicket = event.tickets?.find((t) => t.id === selectedTicketId);
  const { registeredSeats } = getTicketTotals(event.tickets || []);
  const eventMaxReached = Number(event.maxRegistrations) > 0 && registeredSeats >= Number(event.maxRegistrations);
  const isEventClosed = event.registrationClosed || event.status !== 'published' || eventMaxReached;

  const handleFieldChange = (label, value) => {
    setResponses((prev) => ({ ...prev, [label]: value }));
    if (fieldErrors[label]) {
      setFieldErrors((prev) => ({ ...prev, [label]: '' }));
    }
  };

  const handleCheckboxOption = (label, option, checked) => {
    const current = Array.isArray(responses[label]) ? responses[label] : [];
    const next = checked ? [...current, option] : current.filter((item) => item !== option);
    handleFieldChange(label, next);
  };

  const validateForm = () => {
    const errs = {};
    if (!selectedTicket) {
      errs._ticket = 'Please select a ticket category';
    } else {
      const avail = getTicketAvailability(selectedTicket, event);
      if (avail.soldOut) errs._ticket = 'This ticket category is sold out';
      else if (avail.expired) errs._ticket = `Registration ended on ${selectedTicket.endDate}`;
      else if (avail.notStarted) errs._ticket = `Registration opens on ${selectedTicket.startDate}`;
      else if (avail.eventMaxReached) errs._ticket = 'This event has reached its maximum registration limit';
    }

    formFields.forEach((field) => {
      const val = responses[field.label];
      const empty =
        field.type === 'checkbox'
          ? field.options?.length > 0
            ? !Array.isArray(val) || val.length === 0
            : !val
          : field.type === 'file'
            ? !(val && (val.dataUrl || val.name))
            : !val || String(val).trim() === '';

      if (field.required && empty) {
        errs[field.label] = `${field.label} is required`;
        return;
      }
      if (empty) return;

      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val).trim())) {
        errs[field.label] = 'Enter a valid email address';
      }

      if (field.type === 'phone') {
        const digits = String(val).replace(/\D/g, '');
        if (!/^[+\d\s()-]{7,20}$/.test(String(val).trim()) || digits.length < 7 || digits.length > 15) {
          errs[field.label] = 'Enter a valid phone number (7–15 digits)';
        }
      }

      if ((field.type === 'text' || field.type === 'textarea') && typeof val === 'string') {
        if (field.minLength && val.trim().length < Number(field.minLength)) {
          errs[field.label] = `Minimum ${field.minLength} characters required`;
        } else if (field.maxLength && val.trim().length > Number(field.maxLength)) {
          errs[field.label] = `Maximum ${field.maxLength} characters allowed`;
        }
      }

      if (field.type === 'number') {
        const num = Number(val);
        if (Number.isNaN(num)) {
          errs[field.label] = 'Enter a valid number';
        } else if (field.min !== undefined && field.min !== '' && num < Number(field.min)) {
          errs[field.label] = `Value must be at least ${field.min}`;
        } else if (field.max !== undefined && field.max !== '' && num > Number(field.max)) {
          errs[field.label] = `Value must be at most ${field.max}`;
        }
      }
    });

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted registration fields.');
      return;
    }

    setSubmitting(true);
    try {
      const record = await registerParticipant({
        eventId: event.id,
        ticketId: selectedTicketId,
        responses,
      });
      toast.success('Registration confirmed! Pass & email confirmation ready.');
      navigate(`/registration/success/${record.registrationId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`surface-card rounded-2xl p-5 sm:p-8 space-y-6 ${className}`}>
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Participant Registration</h2>
        <p className="text-sm text-muted mt-1">
          Choose your free ticket tier and complete the registration form below.
        </p>
      </div>

      {isEventClosed && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm">
          {eventMaxReached
            ? 'This event has reached its maximum registration limit.'
            : 'Registration for this event is currently closed.'}
        </div>
      )}

      {/* Ticket Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-main">
          1. Select Ticket Category <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(event.tickets || []).map((ticket) => {
            const avail = getTicketAvailability(ticket, event);
            const active = selectedTicketId === ticket.id;

            return (
              <button
                key={ticket.id}
                type="button"
                disabled={avail.unavailable || isEventClosed}
                onClick={() => setSelectedTicketId(ticket.id)}
                className={`text-left p-4 rounded-xl border transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                  active
                    ? 'border-[#34A99D] bg-[#FFF3C8]/65 dark:bg-[#34A99D]/15 ring-2 ring-[#34A99D]/25'
                    : 'border-theme hover:border-[#34A99D]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#34A99D]">
                    <Ticket className="w-3.5 h-3.5" /> FREE
                  </span>
                  {active && <CheckCircle2 className="w-4 h-4 text-[#34A99D]" />}
                </div>
                <p className="font-bold text-sm text-main">{ticket.name}</p>
                <div className="mt-2">
                  <StatusBadge status={avail.badgeStatus} label={avail.badgeLabel} />
                </div>
              </button>
            );
          })}
        </div>
        {fieldErrors._ticket && <p className="text-xs text-rose-500">{fieldErrors._ticket}</p>}
      </div>

      {/* Dynamic Fields */}
      <div className="space-y-4 pt-4 border-t border-theme">
        <h3 className="text-sm font-semibold text-main">2. Attendee Information</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {formFields.map((field) => {
            const fullWidth =
              field.type === 'textarea' ||
              field.type === 'radio' ||
              field.type === 'checkbox' ||
              field.type === 'file';
            const err = fieldErrors[field.label];

            if (field.type === 'dropdown') {
              return (
                <div key={field.id} className={fullWidth ? 'sm:col-span-2' : ''}>
                  <FormInput
                    as="select"
                    label={field.label}
                    required={field.required}
                    helpText={field.helpText}
                    error={err}
                    value={responses[field.label] || ''}
                    onChange={(e) => handleFieldChange(field.label, e.target.value)}
                    options={[
                      { value: '', label: field.placeholder || `Select ${field.label}` },
                      ...(field.options || []).map((o) => ({ value: o, label: o })),
                    ]}
                  />
                </div>
              );
            }

            if (field.type === 'radio') {
              return (
                <div key={field.id} className="sm:col-span-2 space-y-2">
                  <label className="block text-xs sm:text-sm font-medium text-main">
                    {field.label}
                    {field.required && <span className="text-rose-500 ml-1">*</span>}
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {(field.options || []).map((opt) => (
                      <label
                        key={opt}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-theme text-sm cursor-pointer hover:border-[#34A99D]"
                      >
                        <input
                          type="radio"
                          name={field.id}
                          checked={responses[field.label] === opt}
                          onChange={() => handleFieldChange(field.label, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  {err && <p className="text-xs text-rose-500">{err}</p>}
                  {!err && field.helpText && <p className="text-xs text-muted">{field.helpText}</p>}
                </div>
              );
            }

            if (field.type === 'checkbox') {
              return (
                <div key={field.id} className="sm:col-span-2 space-y-2">
                  <label className="block text-xs sm:text-sm font-medium text-main">
                    {field.label}
                    {field.required && <span className="text-rose-500 ml-1">*</span>}
                  </label>
                  {field.options?.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {field.options.map((opt) => {
                        const checked = Array.isArray(responses[field.label]) && responses[field.label].includes(opt);
                        return (
                          <label
                            key={opt}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-theme text-sm cursor-pointer hover:border-[#34A99D]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => handleCheckboxOption(field.label, opt, e.target.checked)}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <label className="inline-flex items-center gap-2 text-sm text-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(responses[field.label])}
                        onChange={(e) => handleFieldChange(field.label, e.target.checked)}
                      />
                      <span>{field.placeholder || 'Yes, confirm'}</span>
                    </label>
                  )}
                  {err && <p className="text-xs text-rose-500">{err}</p>}
                </div>
              );
            }

            if (field.type === 'file') {
              const fileVal = responses[field.label];
              const handleFilePick = async (e) => {
                const picked = e.target.files?.[0];
                if (!picked) return;
                if (picked.size > 2 * 1024 * 1024) {
                  toast.error('Please upload a file smaller than 2MB.');
                  return;
                }
                const dataUrl = await readFileAsDataURL(picked);
                handleFieldChange(field.label, {
                  name: picked.name,
                  size: picked.size,
                  type: picked.type,
                  dataUrl,
                });
              };

              return (
                <div key={field.id} className="sm:col-span-2 space-y-2">
                  <label className="block text-xs sm:text-sm font-medium text-main">
                    {field.label}
                    {field.required && <span className="text-rose-500 ml-1">*</span>}
                  </label>
                  {fileVal?.name ? (
                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#34A99D] bg-[#FFF3C8]/50 dark:bg-[#1D3840]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#34A99D] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-main truncate">{fileVal.name}</p>
                          <p className="text-xs text-muted">{Math.max(1, Math.round((fileVal.size || 0) / 1024))} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFieldChange(field.label, null)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        aria-label={`Remove ${field.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-[#E5CB90] dark:border-[#2F5965] hover:border-[#34A99D] bg-[#FFF3C8]/35 dark:bg-[#1D3840] cursor-pointer transition">
                      <div className="w-9 h-9 rounded-lg bg-[#FFF3C8] dark:bg-[#122328] border border-[#E5CB90] text-[#34A99D] flex items-center justify-center shrink-0">
                        <Upload className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-main">
                          {field.placeholder || 'Click to upload file'}
                        </p>
                        <p className="text-xs text-muted">
                          Accepted: {field.accept || 'image/*,.pdf'} • Max 2MB
                        </p>
                      </div>
                      <input
                        type="file"
                        accept={field.accept || 'image/*,.pdf'}
                        onChange={handleFilePick}
                        className="hidden"
                      />
                    </label>
                  )}
                  {err && <p className="text-xs text-rose-500">{err}</p>}
                  {!err && field.helpText && <p className="text-xs text-muted">{field.helpText}</p>}
                </div>
              );
            }

            return (
              <div key={field.id} className={fullWidth ? 'sm:col-span-2' : ''}>
                <FormInput
                  as={field.type === 'textarea' ? 'textarea' : 'input'}
                  type={
                    field.type === 'phone'
                      ? 'tel'
                      : field.type === 'textarea'
                        ? 'text'
                        : field.type
                  }
                  label={field.label}
                  placeholder={field.placeholder}
                  helpText={field.helpText}
                  required={field.required}
                  error={err}
                  value={responses[field.label] || ''}
                  onChange={(e) => handleFieldChange(field.label, e.target.value)}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-theme flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Free registration • Instant unique Registration ID &amp; downloadable QR pass
        </p>
        <button
          type="submit"
          disabled={submitting || isEventClosed}
          className="btn btn-primary btn-lg w-full sm:w-auto"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Complete Free Registration
        </button>
      </div>
    </form>
  );
}
