import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  UserCheck,
  BarChart3,
  Flag,
  Settings,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { reports } = useAppData();
  const navigate = useNavigate();

  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  const navItems = [
    { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Organizations', to: '/admin/organizations', icon: Building2 },
    { label: 'All Events', to: '/admin/events', icon: CalendarDays },
    { label: 'Registrations', to: '/admin/registrations', icon: UserCheck },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    {
      label: 'Reported Events',
      to: '/admin/reported-events',
      icon: Flag,
      badge: pendingReportsCount,
    },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    toast.success('Signed out of Super Admin Panel');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex bg-[var(--bg-primary)] text-main">
      <Sidebar
        brandTitle="EventPulse"
        brandSubtitle="Super Admin Console"
        accentBadge="ADMIN"
        items={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-y-auto">
        <Header
          title="Super Admin Console"
          subtitle="Platform-wide governance, organizations, moderation, and growth"
          onOpenMobileMenu={() => setMobileOpen(true)}
          user={user}
          publicPreviewUrl="/"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
