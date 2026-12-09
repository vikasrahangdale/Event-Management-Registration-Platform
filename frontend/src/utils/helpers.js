export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h, 10);
  if (Number.isNaN(hour)) return timeStr;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m || '00'} ${suffix}`;
}

export function slugify(text) {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateRegistrationId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `EP-${new Date().getFullYear()}-${num}`;
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getTicketTotals(tickets = []) {
  const totalCapacity = tickets.reduce((sum, t) => sum + Number(t.quantity || 0), 0);
  const registeredSeats = tickets.reduce((sum, t) => sum + Number(t.registered || 0), 0);
  const remainingSeats = Math.max(0, totalCapacity - registeredSeats);
  const percentage = totalCapacity > 0 ? Math.min(100, Math.round((registeredSeats / totalCapacity) * 100)) : 0;
  return { totalCapacity, registeredSeats, remainingSeats, percentage };
}

export function buildMonthlyTrend({ organizations = [], events = [], registrations = [] }) {
  const buckets = new Map();

  function addToBucket(dateStr, field) {
    if (!dateStr) return;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d);
    if (!buckets.has(key)) {
      buckets.set(key, { key, month: label, organizations: 0, events: 0, registrations: 0 });
    }
    buckets.get(key)[field] += 1;
  }

  organizations.forEach((o) => addToBucket(o.createdAt, 'organizations'));
  events.forEach((e) => addToBucket(e.createdAt || e.date, 'events'));
  registrations.forEach((r) => addToBucket(r.registeredAt, 'registrations'));

  if (buckets.size === 0) {
    const nowLabel = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date());
    return [{ month: nowLabel, organizations: 0, events: 0, registrations: 0 }];
  }

  return Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key));
}
