import { useState } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, RotateCcw, Save, Shield, Sliders } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import FormInput from '../../components/common/FormInput';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

export default function AdminSettingsPage() {
  const { user, updateSessionUser } = useAuth();
  const { platformSettings, savePlatformSettings, resetAllDemoData } = useAppData();

  const [profile, setProfile] = useState({
    name: user?.name || 'Platform Super Admin',
    email: user?.email || 'admin@eventpulse.io',
  });

  const [settings, setSettings] = useState(platformSettings);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateSessionUser(profile);
    toast.success('Admin profile updated');
  };

  const handleSavePlatform = (e) => {
    e.preventDefault();
    savePlatformSettings(settings);
    toast.success('Platform settings saved');
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwords.next.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Admin password updated (demo mode)');
    setPasswords({ current: '', next: '', confirm: '' });
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    setResetOpen(false);
    toast.success('All demo data restored to initial defaults');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-main">Super Admin &amp; Platform Settings</h2>
        <p className="text-sm text-muted mt-0.5">
          Manage your admin profile, password, and global SaaS platform controls.
        </p>
      </div>

      {/* Admin Profile */}
      <form onSubmit={handleSaveProfile} className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Admin Profile</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Admin Name"
            required
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
          />
          <FormInput
            type="email"
            label="Admin Email"
            required
            value={profile.email}
            onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary btn-sm">
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Platform Settings */}
      <form onSubmit={handleSavePlatform} className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Platform Controls</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Platform Name"
            value={settings.platformName}
            onChange={(e) => setSettings((s) => ({ ...s, platformName: e.target.value }))}
          />
          <FormInput
            type="email"
            label="Support Email"
            value={settings.supportEmail}
            onChange={(e) => setSettings((s) => ({ ...s, supportEmail: e.target.value }))}
          />
        </div>

        <div className="space-y-3">
          {[
            { key: 'allowPublicSignups', label: 'Allow new organization self-signups' },
            { key: 'requireEmailVerification', label: 'Require email verification before publishing events' },
            { key: 'maintenanceMode', label: 'Enable platform maintenance banner' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3.5 rounded-xl border border-theme cursor-pointer"
            >
              <span className="text-sm text-main">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(settings[item.key])}
                onChange={(e) => setSettings((s) => ({ ...s, [item.key]: e.target.checked }))}
                className="w-4 h-4 rounded accent-[#34A99D]"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" onClick={() => setResetOpen(true)} className="btn btn-outline btn-sm">
            <RotateCcw className="w-4 h-4" />
            Reset Data
          </button>
          <button type="submit" className="btn btn-primary btn-sm">
            <Save className="w-4 h-4" />
            Save Platform Settings
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#34A99D] dark:text-[#E5CB90]" />
          <h3 className="text-base font-bold text-main">Change Admin Password</h3>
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
            label="Confirm Password"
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

      <ConfirmationDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data"
        description="This restores all events, organizations, registrations, and moderation reports to their initial mock state."
        confirmText="Reset Data"
      />
    </div>
  );
}
