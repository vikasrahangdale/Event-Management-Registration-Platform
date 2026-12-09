import { Search, X } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}) {
  return (
    <div className={cn('relative w-full', className)}>
      <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl bg-white dark:bg-[#1D3840] border border-[#E6D3A3] dark:border-[#2F5965] text-[#17323A] dark:text-[#FFF3C8] placeholder:text-[#458393]/60 dark:placeholder:text-[#B9CED3]/65 focus:outline-none focus:border-[#34A99D] focus:ring-2 focus:ring-[#34A99D]/25 transition"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-main cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
