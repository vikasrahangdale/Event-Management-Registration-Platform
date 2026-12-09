import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';



import AuthLayout from '../../layouts/AuthLayout';
import FormInput from '../../components/common/FormInput';
import { authService } from '../../services/authService';

const schema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await authService.resetPassword(values);
      toast.success('Password updated! Sign in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Security"
      title="Set a new password"
      subtitle="Choose a strong password with at least 6 characters."
    >
      <div className="surface-card rounded-2xl p-6 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="New password"
            type="password"
            placeholder="Min 6 characters"
            required
            error={errors.password?.message}
            {...register('password')}
          />
          <FormInput
            label="Confirm new password"
            type="password"
            placeholder="Re-enter password"
            required
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Update password
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
