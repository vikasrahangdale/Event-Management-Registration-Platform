import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';
import { buildMonthlyTrend, getTicketTotals } from '../../utils/helpers';

export default function AdminOverviewPage() {
  const { organizations, events, registrations, reports } = useAppData();
  const { isDark } = useTheme();

  const stats = useMemo(() => {
    const totalOrgs = organizations.length;
    const activeOrgs = organizations.filter((o) => o.status === 'active').length;
    const inactiveOrgs = totalOrgs - activeOrgs;
    const totalEvents = events.length;
    const publishedEvents = events.filter((e) => e.status === 'published').length;
    const totalRegistrations = events.reduce(
      (sum, e) => sum + getTicketTotals(e.tickets).registeredSeats,
      0
    );
    return { totalOrgs, activeOrgs, inactiveOrgs, totalEvents, publishedEvents, totalRegistrations };
  }, [organizations, events]);

  const popularCategories = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + 1;
    });
    return Object.entries(map).map(([category, count]) => ({ category, count }));
  }, [events]);

  const pendingReports = reports.filter((r) => r.status === 'pending');
  const growthSeries = useMemo(
    () => buildMonthlyTrend({ organizations, events, registrations }),
    [organizations, events, registrations]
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
          <h2 className="text-xl sm:text-2xl font-semibold text-main">Platform Health &amp; Governance</h2>
          <p className="text-sm text-muted mt-1">
            Monitor organizations, published events, registration trends, and moderation alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/organizations" className="btn btn-outline btn-sm">
            Manage Orgs
          </Link>
          <Link to="/admin/reported-events" className="btn btn-primary btn-sm">
            <ShieldAlert className="w-4 h-4" />
            Reports ({pendingReports.length})
          </Link>
        </div>
      </div>

      {/* 6 Required Admin Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Orgs" value={stats.totalOrgs} icon={Building2} accent="navy" />
        <StatCard title="Active Orgs" value={stats.activeOrgs} icon={CheckCircle2} accent="teal" />
        <StatCard title="Inactive Orgs" value={stats.inactiveOrgs} icon={XCircle} accent="rose" />
        <StatCard title="Total Events" value={stats.totalEvents} icon={Calendar} accent="navy" />
        <StatCard title="Published" value={stats.publishedEvents} icon={Globe} accent="teal" />
        <StatCard title="Registrations" value={stats.totalRegistrations} icon={Users} accent="teal" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registration Trends</h3>
          <p className="text-xs text-muted mb-4">Platform-wide attendee signups by month</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthSeries} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="registrations" stroke="#34A99D" fill="#34A99D" fillOpacity={0.22} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Organization &amp; Event Growth</h3>
          <p className="text-xs text-muted mb-4">New organizations onboarded vs events launched</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="organizations" name="Organizations" stroke="#34A99D" strokeWidth={2.5} />
                <Line type="monotone" dataKey="events" name="Events" stroke={isDark ? '#E5CB90' : '#458393'} strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Popular Event Categories</h3>
          <p className="text-xs text-muted mb-4">Active event volume by topic category</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularCategories} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="category" stroke={axisColor} fontSize={11} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Events" fill="#34A99D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-main">Pending Moderation Reports</h3>
            <Link to="/admin/reported-events" className="text-xs font-semibold text-[#34A99D] dark:text-[#E5CB90] hover:underline">
              Review all
            </Link>
          </div>
          {pendingReports.length === 0 ? (
            <p className="text-sm text-muted py-8 text-center">All reported events have been reviewed.</p>
          ) : (
            <div className="space-y-3">
              {pendingReports.map((rep) => (
                <div key={rep.id} className="p-3.5 rounded-xl border border-theme space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-rose-500">{rep.reason}</span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-sm font-semibold text-main truncate">{rep.eventName}</p>
                  <p className="text-xs text-muted truncate">Org: {rep.organizationName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
