import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, ImagePlus, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';



import AuthLayout from '../../layouts/AuthLayout';
import FormInput from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';
import { readFileAsDataURL } from '../../utils/helpers';

const signupSchema = z
  .object({
    organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(7, 'Enter a valid phone number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    description: z.string().min(10, 'Write a brief description (at least 10 characters)'),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: 'Please accept the terms to continue',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function OrganizationSignupPage() {
  const { signupOrganization, loading } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [logo, setLogo] = useState('');
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      organizationName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      description: '',
      termsAccepted: false,
    },
  });

  const handleLogoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataURL(file);
    setLogo(dataUrl);
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await signupOrganization({ ...values, logo });
      toast.success('Organization account created');
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout
      badge="Get Started Free"
      title="Create your organization"
      subtitle="Set up your workspace in under a minute and publish your first event."
      maxWidth="max-w-xl"
    >
      <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
        {serverError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Compact Logo Picker */}
          <div className="flex items-center gap-4 p-3.5 rounded-xl surface-elevated">
            {logo ? (
              <img
                src={logo}
                alt="Organization logo preview"
                className="w-12 h-12 rounded-xl object-cover border border-theme shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl border border-dashed border-theme flex items-center justify-center text-muted shrink-0">
                <ImagePlus className="w-5 h-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-main">Organization logo</p>
              <p className="text-xs text-muted">Optional square PNG, JPG, or SVG</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-outline btn-xs"
              >
                {logo ? 'Change' : 'Upload'}
              </button>
              {logo && (
                <button
                  type="button"
                  onClick={() => setLogo('')}
                  aria-label="Remove logo"
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoSelect}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Organization name"
              placeholder="Enter Name"
              required
              error={errors.organizationName?.message}
              {...register('organizationName')}
            />
            <FormInput
              label="Work email"
              type="email"
              placeholder="Email"
              required
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <FormInput
            label="Phone number"
            type="tel"
            placeholder=" Phone Number"
            required
            error={errors.phone?.message}
            {...register('phone')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Password"
              type="password"
              placeholder="Min 6 characters"
              required
              error={errors.password?.message}
              {...register('password')}
            />
            <FormInput
              label="Confirm password"
              type="password"
              placeholder="Re-enter password"
              required
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>

          <FormInput
            as="textarea"
            rows={3}
            label="About your organization"
            placeholder="Tell attendees what kinds of events or communities you host..."
            required
            error={errors.description?.message}
            {...register('description')}
          />

          <div>
            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-muted cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 rounded border-[#E5CB90] accent-[#34A99D]"
                  {...register('termsAccepted')}
                />
              <span>
                I agree to the <span className="text-main font-medium">Terms of Service</span> and{' '}
                <span className="text-main font-medium">Organizer Data Policy</span>.
              </span>
            </label>
            {errors.termsAccepted && (
              <p className="mt-1 text-xs text-rose-500">{errors.termsAccepted.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg w-full"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create organization account
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="pt-4 border-t border-theme text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
