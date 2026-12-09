import { useState } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  LayoutTemplate,
  ClipboardList,
  Users,
  BarChart3,
  Building2,
  Settings,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { events } = useAppData();
  const { id } = useParams();
  const navigate = useNavigate();

  const orgEvents = events.filter((e) => e.orgId === (user?.orgId || 'org-1'));
  const defaultEventId = id || orgEvents[0]?.id || events[0]?.id || 'evt-1';
  const activeEvent = events.find((e) => e.id === defaultEventId);

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Events', to: '/dashboard/events', icon: CalendarDays, end: true },
    { label: 'Create Event', to: '/dashboard/events/create', icon: PlusCircle },
    { label: 'Landing Page Builder', to: `/dashboard/events/${defaultEventId}/landing-page`, icon: LayoutTemplate },
    { label: 'Registration Form Builder', to: `/dashboard/events/${defaultEventId}/registration-form`, icon: ClipboardList },
    { label: 'Participants', to: `/dashboard/events/${defaultEventId}/participants`, icon: Users },
    { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Organization Profile', to: '/dashboard/profile', icon: Building2 },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    toast.success('Signed out of Organization Dashboard');
    navigate('/login');
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex bg-[var(--bg-primary)] text-main">
      <Sidebar
        brandTitle="EventPulse"
        brandSubtitle={user?.name || 'Organization Hub'}
        accentBadge="ORG"
        items={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-y-auto">
        <Header
          title={user?.name || 'Organization Dashboard'}
          subtitle="Manage events, visual landing pages, forms, and registrations"
          onOpenMobileMenu={() => setMobileOpen(true)}
          user={user}
          publicPreviewUrl={activeEvent ? `/event/${activeEvent.slug}` : '/'}
          action={
            <button
              type="button"
              onClick={() => navigate('/dashboard/events/create')}
              className="hidden sm:inline-flex btn btn-primary btn-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Create Event
            </button>
          }
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
