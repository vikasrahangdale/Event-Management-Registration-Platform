import { useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, KeyRound, Palette } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';
import FormInput from '../../components/common/FormInput';

export default function OrgSettingsPage() {
  const { user } = useAuth();
  const { organizations, updateOrganization } = useAppData();
  const { theme, setTheme } = useTheme();

  const org = organizations.find((o) => o.id === (user?.orgId || 'org-1')) || organizations[0];

  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [notifications, setNotifications] = useState(
    org?.notifications || {
      newRegistration: true,
      dailyDigest: true,
      capacityAlerts: true,
      marketingUpdates: false,
    }
  );

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwords.next.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    toast.success('Password updated successfully (demo mode).');
    setPasswords({ current: '', next: '', confirm: '' });
  };

  const toggleNotif = async (key) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    try {
      await updateOrganization(org?.id, { notifications: next });
      toast.success('Notification preference saved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Account Settings</h2>
        <p className="text-sm text-muted mt-0.5">
          Security, theme preferences, and registration notifications.
        </p>
      </div>

      {/* Appearance */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Palette className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Dashboard Theme</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'light', label: 'Warm Cream Theme (#FFF3C8)' },
            { id: 'dark', label: 'Deep Petrol Theme (#122328)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTheme(opt.id)}
              className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition cursor-pointer ${
                theme === opt.id
                  ? 'border-[#34A99D] bg-[#FFF3C8] dark:bg-[#34A99D]/15 text-[#17323A] dark:text-[#FFF3C8]'
                  : 'border-theme text-muted hover:text-main'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Notification Preferences</h3>
        </div>

        <div className="space-y-3">
          {[
            { key: 'newRegistration', label: 'Instant alert on new participant registration' },
            { key: 'dailyDigest', label: 'Daily event performance summary email' },
            { key: 'capacityAlerts', label: 'Alert when a ticket category reaches 90% capacity' },
            { key: 'marketingUpdates', label: 'Product tips and feature announcements' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-theme cursor-pointer"
            >
              <span className="text-sm text-main">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(notifications[item.key])}
                onChange={() => toggleNotif(item.key)}
                className="w-4 h-4 rounded accent-[#34A99D]"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <form onSubmit={handlePasswordSubmit} className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Change Password</h3>
        </div>

        <FormInput
          type="password"
          label="Current Password"
          required
          value={passwords.current}
          onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            type="password"
            label="New Password"
            required
            value={passwords.next}
            onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
          />
          <FormInput
            type="password"
            label="Confirm New Password"
            required
            value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary btn-sm">
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
