import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, Calendar, TrendingUp, Users } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { buildMonthlyTrend, getTicketTotals } from '../../utils/helpers';

const PIE_COLORS = ['#34A99D', '#458393', '#E5CB90', '#2A8F84', '#7BB3BC'];

export default function OrgAnalyticsPage() {
  const { user } = useAuth();
  const { events, registrations } = useAppData();
  const { isDark } = useTheme();

  const orgEvents = useMemo(
    () => events.filter((e) => e.orgId === (user?.orgId || 'org-1')),
    [events, user]
  );

  const totals = useMemo(() => {
    let capacity = 0;
    let registered = 0;
    const tierMap = {};
    const catMap = {};

    orgEvents.forEach((evt) => {
      const t = getTicketTotals(evt.tickets);
      capacity += t.totalCapacity;
      registered += t.registeredSeats;
      catMap[evt.category] = (catMap[evt.category] || 0) + t.registeredSeats;
      (evt.tickets || []).forEach((tk) => {
        tierMap[tk.name] = (tierMap[tk.name] || 0) + Number(tk.registered || 0);
      });
    });

    return {
      capacity,
      registered,
      fillRate: capacity > 0 ? Math.round((registered / capacity) * 100) : 0,
      tierSeries: Object.entries(tierMap).map(([name, value]) => ({ name, value })),
      categorySeries: Object.entries(catMap).map(([category, count]) => ({ category, count })),
    };
  }, [orgEvents]);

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
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Organization Analytics</h2>
        <p className="text-sm text-muted mt-0.5">
          Cross-event conversion performance, ticket demand, and category trends.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Events Hosted" value={orgEvents.length} icon={Calendar} accent="navy" />
        <StatCard title="Total Registrations" value={totals.registered} icon={Users} accent="teal" />
        <StatCard title="Total Seat Capacity" value={totals.capacity} icon={BarChart3} accent="slate" />
        <StatCard title="Average Fill Rate" value={`${totals.fillRate}%`} icon={TrendingUp} accent="teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registration Momentum</h3>
          <p className="text-xs text-muted mb-4">Monthly signups across your events</p>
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

        <div className="lg:col-span-5 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registrations by Ticket Tier</h3>
          <p className="text-xs text-muted mb-4">Distribution across General, Student Pass &amp; VIP</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={totals.tierSeries}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={86}
                  paddingAngle={4}
                >
                  {totals.tierSeries.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-12 surface-card rounded-2xl p-5">
          <h3 className="text-base font-bold text-main mb-1">Registrations by Event Category</h3>
          <p className="text-xs text-muted mb-4">Audience engagement broken down by event category</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={totals.categorySeries} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="category" stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Registrations" fill="#34A99D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
