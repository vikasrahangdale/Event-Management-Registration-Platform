import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { eventService } from '../services/eventService';
import { organizationService } from '../services/organizationService';
import { adminService } from '../services/adminService';
import { useAuth } from './AuthContext';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { isAuthenticated, role } = useAuth();

  const [events, setEvents] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [reports, setReports] = useState([]);
  const [activity, setActivity] = useState([]);
  const [platformSettings, setPlatformSettings] = useState({
    platformName: 'EventPulse SaaS',
    supportEmail: 'support@eventpulse.io',
    allowPublicSignups: true,
    requireEmailVerification: false,
    maxTicketsPerEvent: 5000,
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const syncData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isAuthenticated && role === 'organization') {
        const data = await organizationService.getDashboard();
        setOrganizations(data.organization ? [data.organization] : []);
        setEvents(data.events || []);
        setRegistrations(data.registrations || []);
        setActivity(data.activity || []);
      } else if (isAuthenticated && role === 'admin') {
        const data = await adminService.getOverview();
        setOrganizations(data.organizations || []);
        setEvents(data.events || []);
        setRegistrations(data.registrations || []);
        setReports(data.reports || []);
        if (data.platformSettings) setPlatformSettings(data.platformSettings);
      } else {
        const publicEvents = await eventService.listPublicEvents();
        setEvents(publicEvents || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, role]);

  useEffect(() => {
    syncData();
  }, [syncData]);

  const createEvent = async (payload) => {
    const created = await eventService.createEvent(payload);
    setEvents((prev) => [created, ...prev]);
    return created;
  };

  const updateEvent = async (id, patch, activityLabel) => {
    const updated = await eventService.updateEvent(id, { ...patch, activityLabel });
    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    return updated;
  };

  const deleteEvent = async (id) => {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const registerParticipant = async ({ eventId, ticketId, responses }) => {
    const { registration, event } = await eventService.registerParticipant(eventId, {
      ticketId,
      responses,
    });
    setEvents((prev) => prev.map((e) => (e.id === eventId ? event : e)));
    setRegistrations((prev) => [registration, ...prev]);
    return registration;
  };

  const updateOrganization = async (_orgId, patch) => {
    const updated = await organizationService.updateProfile(patch);
    setOrganizations((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    return updated;
  };

  const refreshOrganizations = () => syncData();

  const toggleOrganizationStatus = async (orgId, status) => {
    const updated = await adminService.toggleOrganizationStatus(orgId, status);
    setOrganizations((prev) => prev.map((o) => (o.id === orgId ? updated : o)));
  };

  const takeDownEvent = async (eventId, reportId = null) => {
    const data = await adminService.takeDownEvent(eventId, reportId);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
    if (data.reports) setReports(data.reports);
  };

  const resolveReport = async (reportId, status = 'resolved') => {
    const updated = await adminService.updateReportStatus(reportId, status);
    setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
  };

  const addReport = async ({ eventId, reason, details, reporterEmail }) => {
    const created = await eventService.reportEvent(eventId, { reason, details, reporterEmail });
    setReports((prev) => [created, ...prev]);
    return created;
  };

  const savePlatformSettings = async (nextSettings) => {
    const saved = await adminService.updatePlatformSettings(nextSettings);
    setPlatformSettings(saved);
  };

  const resetAllDemoData = async () => {
    const fresh = await adminService.resetDemoData();
    setOrganizations(fresh.organizations || []);
    setEvents(fresh.events || []);
    setRegistrations(fresh.registrations || []);
    setReports(fresh.reports || []);
    if (fresh.platformSettings) setPlatformSettings(fresh.platformSettings);
  };

  return (
    <AppDataContext.Provider
      value={{
        events,
        organizations,
        registrations,
        reports,
        activity,
        platformSettings,
        loading,
        error,
        syncData,
        createEvent,
        updateEvent,
        deleteEvent,
        registerParticipant,
        updateOrganization,
        refreshOrganizations,
        toggleOrganizationStatus,
        takeDownEvent,
        resolveReport,
        addReport,
        savePlatformSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
