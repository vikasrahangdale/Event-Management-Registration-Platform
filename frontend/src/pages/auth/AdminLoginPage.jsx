import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import FormInput from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';

const adminSchema = z.object({
  email: z.string().email('Enter a valid admin email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function AdminLoginPage() {
  const { loginAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await loginAdmin(values);
      toast.success('Signed in as Super Admin');
      navigate('/admin/dashboard');
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  const fillDemoAdmin = () => {
    setValue('email', 'admin@eventpulse.io', { shouldValidate: true });
    setValue('password', 'Admin@123', { shouldValidate: true });
  };

  return (
    <AuthLayout
      badge="Super Admin Console"
      title="Platform administration"
      subtitle="Sign in to oversee organizations, review reported events, and monitor platform growth."
      asideTitle="Centralized governance for every event on your platform."
      asideDescription="Approve or deactivate organizations, audit participant registrations, and resolve moderation flags quickly."
      highlights={[
        'Tenant lifecycle controls across all registered organizations',
        'Moderation queue to review and take down flagged events',
        'Platform-wide growth analytics across categories and signups',
      ]}
    >
      <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
        {serverError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Admin email"
            type="email"
            placeholder="admin@eventpulse.io"
            required
            error={errors.email?.message}
            {...register('email')}
          />

          <FormInput
            label="Password"
            type="password"
            placeholder="Enter admin password"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline cursor-pointer"
            >
              Fill demo admin
            </button>
            <Link to="/login" className="text-muted hover:text-main transition-colors">
              Organization login →
            </Link>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Enter admin console
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
