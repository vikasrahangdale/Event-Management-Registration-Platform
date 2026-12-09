import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layouts/AuthLayout';
import FormInput from '../../components/common/FormInput';
import { authService } from '../../services/authService';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await authService.requestPasswordReset(values.email);
      setSentTo(values.email);
      toast.success('Reset instructions prepared');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Account Recovery"
      title="Forgot your password?"
      subtitle="Enter your organization email to receive password reset instructions."
    >
      <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
        {sentTo ? (
          <div className="text-center space-y-4 py-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3C8] dark:bg-[#1D3840] border border-[#E5CB90] dark:border-[#2F5965] text-[#34A99D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-main">Check your inbox</h2>
            <p className="text-sm text-muted">
              Password recovery instructions were generated for{' '}
              <span className="font-medium text-main">{sentTo}</span>.
            </p>
            <Link to="/reset-password" className="btn btn-primary btn-md w-full">
              Continue to reset password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormInput
              label="Organization email"
              type="email"
              placeholder="org@eventpulse.io"
              required
              error={errors.email?.message}
              {...register('email')}
            />
            <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send reset link
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-theme">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-main">
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
