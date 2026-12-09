import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import LandingBuilderWorkspace from '../../components/landing-builder/LandingBuilderWorkspace';
import FilterDropdown from '../../components/common/FilterDropdown';
import EmptyState from '../../components/common/EmptyState';

export default function LandingPageBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, updateEvent } = useAppData();

  const orgEvents = events.filter((e) => e.orgId === (user?.orgId || 'org-1'));
  const event = events.find((e) => e.id === id) || orgEvents[0];

  const [sections, setSections] = useState(event?.landingSections || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (event) setSections(event.landingSections || []);
  }, [event?.id]);

  if (!event) {
    return (
      <EmptyState
        title="No Events Available"
        description="Create an event first to design its landing page."
        action={
          <button type="button" onClick={() => navigate('/dashboard/events/create')} className="btn btn-primary btn-md">
            Create Event
          </button>
        }
      />
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateEvent(event.id, { landingSections: sections }, 'Updated landing page design');
      toast.success('Landing page changes saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-main">Landing Page Builder</h2>
          <p className="text-sm text-muted mt-0.5">
            Design a responsive, multi-section public site for your event across desktop, tablet, and mobile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterDropdown
            value={event.id}
            onChange={(nextId) => navigate(`/dashboard/events/${nextId}/landing-page`)}
            options={orgEvents.map((e) => ({ value: e.id, label: e.name }))}
            className="w-full sm:w-64"
          />
          <Link to={`/event/${event.slug}`} className="btn btn-outline btn-sm">
            Open Public Page
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <LandingBuilderWorkspace
        sections={sections}
        onChange={setSections}
        event={event}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
