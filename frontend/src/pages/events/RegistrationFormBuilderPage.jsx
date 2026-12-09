import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import FormBuilderWorkspace from '../../components/form-builder/FormBuilderWorkspace';
import FilterDropdown from '../../components/common/FilterDropdown';
import EmptyState from '../../components/common/EmptyState';

export default function RegistrationFormBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, updateEvent } = useAppData();

  const orgEvents = events.filter((e) => e.orgId === (user?.orgId || 'org-1'));
  const event = events.find((e) => e.id === id) || orgEvents[0];

  const [fields, setFields] = useState(event?.formFields || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (event) setFields(event.formFields || []);
  }, [event?.id]);

  if (!event) {
    return (
      <EmptyState
        title="No Events Found"
        description="Create an event first to customize its registration form."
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
      await updateEvent(event.id, { formFields: fields }, 'Updated registration form');
      toast.success('Registration form configuration saved!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main">Registration Form Builder</h2>
          <p className="text-sm text-muted mt-0.5">
            Configure custom attendee fields, validation rules, and dropdown/radio options.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterDropdown
            value={event.id}
            onChange={(nextId) => navigate(`/dashboard/events/${nextId}/registration-form`)}
            options={orgEvents.map((e) => ({ value: e.id, label: e.name }))}
            className="w-full sm:w-60"
          />
          <Link to={`/event/${event.slug}/register`} className="btn btn-outline btn-sm">
            Test Public Form
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <FormBuilderWorkspace
        fields={fields}
        onChange={setFields}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
