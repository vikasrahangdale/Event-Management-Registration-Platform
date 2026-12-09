import { useMemo } from 'react';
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
import { Building2, Calendar, TrendingUp, Users } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';
import { buildMonthlyTrend, getTicketTotals } from '../../utils/helpers';

export default function AdminAnalyticsPage() {
  const { organizations, events, registrations } = useAppData();
  const { isDark } = useTheme();

  const totalRegs = useMemo(
    () => events.reduce((s, e) => s + getTicketTotals(e.tickets).registeredSeats, 0),
    [events]
  );

  const categoriesData = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + getTicketTotals(e.tickets).registeredSeats;
    });
    return Object.entries(map).map(([category, registrations]) => ({ category, registrations }));
  }, [events]);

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
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Platform Analytics</h2>
        <p className="text-sm text-muted mt-0.5">
          Organization growth, event creation velocity, registration trends, and category demand.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Organizations" value={organizations.length} icon={Building2} accent="navy" />
        <StatCard title="Total Events" value={events.length} icon={Calendar} accent="teal" />
        <StatCard title="Total Registrations" value={totalRegs} icon={Users} accent="teal" />
        <StatCard title="Avg Regs / Event" value={events.length ? Math.round(totalRegs / events.length) : 0} icon={TrendingUp} accent="navy" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Organization Growth</h3>
          <p className="text-xs text-muted mb-4">Organization signups by month</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="organizations" stroke="#34A99D" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Event Growth</h3>
          <p className="text-xs text-muted mb-4">Events launched per month</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="events" fill="#458393" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registration Trends</h3>
          <p className="text-xs text-muted mb-4">Monthly attendee signups across all organizations</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthSeries} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="registrations" stroke="#34A99D" fill="#34A99D" fillOpacity={0.22} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Popular Event Categories</h3>
          <p className="text-xs text-muted mb-4">Total registrations by category</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoriesData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="category" stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="registrations" fill="#E5CB90" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
