import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import FormInput from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';



const loginSchema = z.object({
  email: z.string().email('Enter a valid organization email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});



export default function OrganizationLoginPage() {
  const { loginOrganization, loading } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await loginOrganization(values);
      toast.success('Signed in to your organization workspace');
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout
      badge="Organization Portal"
      title="Welcome back"
      subtitle="Sign in to manage your events, landing pages, and attendee lists."
    >
      <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
        {serverError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Work email"
            type="email"
            placeholder="Email"
            required
            error={errors.email?.message}
            {...register('email')}
          />

          <FormInput
            label="Password"
            type="password"
            placeholder="Enter your password"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-end text-xs sm:text-sm pt-1">
            <Link to="/forgot-password" className="text-muted hover:text-main transition-colors">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg w-full"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign in
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-5 border-t border-theme flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <span className="text-muted">
            New here?{' '}
            <Link to="/signup" className="font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline">
              Create organization
            </Link>
          </span>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-main transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Super Admin login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
