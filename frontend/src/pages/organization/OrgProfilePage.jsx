import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import FormInput from '../../components/common/FormInput';
import FileUpload from '../../components/common/FileUpload';

export default function OrgProfilePage() {
  const { user, updateSessionUser } = useAuth();
  const { organizations, updateOrganization } = useAppData();

  const org = organizations.find((o) => o.id === (user?.orgId || 'org-1')) || organizations[0];

  const [form, setForm] = useState({
    name: org?.name || '',
    email: org?.email || '',
    phone: org?.phone || '',
    website: org?.website || '',
    location: org?.location || '',
    description: org?.description || '',
    logo: org?.logo || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!org) return;
    setForm({
      name: org.name || '',
      email: org.email || '',
      phone: org.phone || '',
      website: org.website || '',
      location: org.location || '',
      description: org.description || '',
      logo: org.logo || '',
    });
  }, [org]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Organization name and email are required.');
      return;
    }
    setSaving(true);
    try {
      await updateOrganization(org?.id, form);
      updateSessionUser({ name: form.name, email: form.email, logo: form.logo });
      toast.success('Organization profile updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Organization Profile</h2>
        <p className="text-sm text-muted mt-0.5">
          Manage your public organizer brand identity and contact details.
        </p>
      </div>

      <form onSubmit={handleSave} className="surface-card rounded-2xl p-5 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
          <div className="sm:col-span-1">
            <FileUpload
              label="Organization Logo"
              value={form.logo}
              onChange={(logo) => setForm((f) => ({ ...f, logo }))}
              aspect="square"
            />
          </div>
          <div className="sm:col-span-2 space-y-4">
            <FormInput
              label="Organization Name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <FormInput
              type="email"
              label="Primary Email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            type="tel"
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <FormInput
            label="City / Location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          />
        </div>

        <FormInput
          label="Website URL"
          placeholder="https://..."
          value={form.website}
          onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
        />

        <FormInput
          as="textarea"
          rows={4}
          label="About Organization"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />

        <div className="pt-3 border-t border-theme flex justify-end">
          <button type="submit" disabled={saving} className="btn btn-primary btn-md">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
}
