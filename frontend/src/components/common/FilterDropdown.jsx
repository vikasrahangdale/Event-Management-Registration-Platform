import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  className = '',
}) {
  return (
    <div className={cn('relative', className)}>
      {label && (
        <label className="block text-xs font-medium text-muted mb-1">{label}</label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none pl-3.5 pr-9 py-2.5 text-sm rounded-xl bg-white dark:bg-[#1D3840] border border-[#E6D3A3] dark:border-[#2F5965] text-[#17323A] dark:text-[#FFF3C8] focus:outline-none focus:border-[#34A99D] focus:ring-2 focus:ring-[#34A99D]/25 cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
}
