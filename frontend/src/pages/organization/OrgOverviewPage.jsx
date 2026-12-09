import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  PlusCircle,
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
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { buildMonthlyTrend, formatDate, getTicketTotals } from '../../utils/helpers';

export default function OrgOverviewPage() {
  const { user } = useAuth();
  const { events, registrations, activity } = useAppData();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const orgEvents = useMemo(
    () => events.filter((e) => e.orgId === (user?.orgId || 'org-1')),
    [events, user]
  );

  const stats = useMemo(() => {
    const totalEvents = orgEvents.length;
    const activeEvents = orgEvents.filter((e) => e.status === 'published' && !e.registrationClosed).length;
    const upcomingEvents = orgEvents.filter((e) => e.status === 'published' || e.status === 'draft').length;
    const completedEvents = orgEvents.filter((e) => e.status === 'completed').length;
    const totalRegistrations = orgEvents.reduce(
      (sum, e) => sum + getTicketTotals(e.tickets).registeredSeats,
      0
    );
    return { totalEvents, activeEvents, upcomingEvents, completedEvents, totalRegistrations };
  }, [orgEvents]);

  const statusChartData = useMemo(() => {
    const counts = { Published: 0, Draft: 0, Completed: 0, Closed: 0, Cancelled: 0 };
    orgEvents.forEach((e) => {
      if (e.status === 'published') counts.Published += 1;
      else if (e.status === 'draft') counts.Draft += 1;
      else if (e.status === 'completed') counts.Completed += 1;
      else if (e.status === 'closed') counts.Closed += 1;
      else if (e.status === 'cancelled') counts.Cancelled += 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [orgEvents]);

  const [eventTab, setEventTab] = useState('upcoming');
  const todayIso = new Date().toISOString().split('T')[0];

  const upcomingList = useMemo(
    () =>
      orgEvents
        .filter((e) => e.status !== 'completed' && e.status !== 'cancelled' && (!e.date || e.date >= todayIso))
        .slice(0, 4),
    [orgEvents, todayIso]
  );

  const pastList = useMemo(
    () =>
      orgEvents
        .filter((e) => e.status === 'completed' || (e.date && e.date < todayIso))
        .slice(0, 4),
    [orgEvents, todayIso]
  );

  const shownEvents = eventTab === 'past' ? pastList : upcomingList;

  const recentRegistrations = useMemo(() => {
    const ids = new Set(orgEvents.map((e) => e.id));
    return registrations.filter((r) => ids.has(r.eventId)).slice(0, 5);
  }, [registrations, orgEvents]);

  const growthSeries = useMemo(
    () => buildMonthlyTrend({ events: orgEvents, registrations }),
    [orgEvents, registrations]
  );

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
      <div className="surface-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-main">
            Welcome back, {user?.name || 'Organizer'}
          </h2>
          <p className="text-sm text-muted mt-1">
            Monitor event registrations, manage landing pages, and launch new experiences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => navigate('/dashboard/events')} className="btn btn-outline btn-sm">
            View events
          </button>
          <button type="button" onClick={() => navigate('/dashboard/events/create')} className="btn btn-primary btn-sm">
            <PlusCircle className="w-4 h-4" />
            Quick create event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total events" value={stats.totalEvents} icon={Calendar} accent="teal" />
        <StatCard title="Active events" value={stats.activeEvents} icon={CalendarCheck2} subtitle="Accepting seats" accent="teal" />
        <StatCard title="Upcoming events" value={stats.upcomingEvents} icon={CalendarClock} subtitle="Live & drafts" accent="navy" />
        <StatCard title="Completed" value={stats.completedEvents} icon={CheckCircle2} subtitle="Past events" accent="slate" />
        <StatCard title="Total registrations" value={stats.totalRegistrations} icon={Users} accent="teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-main">Registration growth</h3>
              <p className="text-xs text-muted mt-0.5">Monthly participant signups across your events</p>
            </div>
            <span className="text-xs text-muted">Monthly</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthSeries} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="registrations" stroke="#34A99D" strokeWidth={2.5} fill="#34A99D" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card rounded-2xl p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-main">Events by status</h3>
            <p className="text-xs text-muted mt-0.5">Distribution across lifecycle stages</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="status" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#34A99D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg p-0.5 bg-[#FFF3C8]/70 dark:bg-[#1D3840] border border-theme">
              {[
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEventTab(t.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition ${
                    eventTab === t.id ? 'bg-[#34A99D] text-white' : 'text-muted hover:text-main'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Link to="/dashboard/events" className="text-xs font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline">
              See all
            </Link>
          </div>
          <div className="space-y-3">
            {shownEvents.length === 0 ? (
              <p className="text-sm text-muted py-4 text-center">
                {eventTab === 'past' ? 'No past events yet.' : 'No upcoming events yet.'}
              </p>
            ) : (
              shownEvents.map((evt) => {
                const { registeredSeats, totalCapacity } = getTicketTotals(evt.tickets);
                return (
                  <Link
                    key={evt.id}
                    to={`/dashboard/events/${evt.id}`}
                    className="block p-3.5 rounded-xl border border-theme hover:border-[#34A99D] transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs text-muted">{formatDate(evt.date)}</span>
                      <StatusBadge status={evt.status} />
                    </div>
                    <p className="text-sm font-medium text-main truncate">{evt.name}</p>
                    <p className="text-xs text-muted mt-1">
                      {registeredSeats} / {totalCapacity} seats filled
                    </p>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-4 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-main">Recent registrations</h3>
            {orgEvents[0] && (
              <Link
                to={`/dashboard/events/${orgEvents[0].id}/participants`}
                className="text-xs font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline inline-flex items-center gap-1"
              >
                Participants <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
          <div className="space-y-3">
            {recentRegistrations.length === 0 ? (
              <p className="text-sm text-muted py-4 text-center">No registrations yet.</p>
            ) : (
              recentRegistrations.map((reg) => (
                <div key={reg.id} className="p-3 rounded-xl border border-theme flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-main truncate">{reg.name}</p>
                    <p className="text-xs text-muted truncate">{reg.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90]/60 dark:border-[#2F5965]">
                      {reg.ticketCategory}
                    </span>
                    <p className="text-[11px] text-muted mt-0.5">{reg.registrationId}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-main">Recent activity</h3>
            <Activity className="w-4 h-4 text-muted" />
          </div>
          <div className="space-y-3">
            {activity.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl border border-theme">
                <div className="w-2 h-2 rounded-full bg-[#34A99D] dark:bg-[#E5CB90] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-main leading-snug">{item.title}</p>
                  <p className="text-xs text-muted mt-1">
                    {item.actor} • {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
