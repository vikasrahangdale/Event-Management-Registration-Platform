import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function FormInput({
  label,
  error,
  helpText,
  required,
  type = 'text',
  as = 'input',
  rows = 3,
  options = [],
  className = '',
  inputClassName = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const baseClasses = cn(
    'w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#1D3840] border text-[#17323A] dark:text-[#FFF3C8] placeholder:text-[#458393]/60 dark:placeholder:text-[#B9CED3]/60 focus:outline-none focus:ring-2 transition',
    error
      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-[#E6D3A3] dark:border-[#2F5965] focus:border-[#34A99D] focus:ring-[#34A99D]/25',
    isPassword && 'pr-10',
    inputClassName
  );

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-main mb-1.5">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {as === 'textarea' ? (
          <textarea rows={rows} className={baseClasses} {...props} />
        ) : as === 'select' ? (
          <select className={baseClasses} {...props}>
            {options.map((opt) => {
              const value = typeof opt === 'string' ? opt : opt.value;
              const optLabel = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={value} value={value}>
                  {optLabel}
                </option>
              );
            })}
          </select>
        ) : (
          <input type={resolvedType} className={baseClasses} {...props} />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-main cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
      {!error && helpText && <p className="mt-1.5 text-xs text-muted">{helpText}</p>}
    </div>
  );
}
