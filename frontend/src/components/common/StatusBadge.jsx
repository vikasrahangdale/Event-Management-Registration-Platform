import { cn } from '../../utils/helpers';

const STATUS_MAP = {
  published: {
    label: 'Published',
    dot: 'bg-[#34A99D]',
    classes: 'bg-[#34A99D]/12 text-[#34A99D] dark:text-[#34A99D] border-[#34A99D]/30',
  },
  active: {
    label: 'Active',
    dot: 'bg-[#34A99D]',
    classes: 'bg-[#34A99D]/12 text-[#34A99D] dark:text-[#34A99D] border-[#34A99D]/30',
  },
  draft: {
    label: 'Draft',
    dot: 'bg-[#E5CB90]',
    classes: 'bg-[#FFF3C8] dark:bg-[#E5CB90]/15 text-[#458393] dark:text-[#E5CB90] border-[#E5CB90] dark:border-[#E5CB90]/35',
  },
  pending: {
    label: 'Pending',
    dot: 'bg-[#E5CB90]',
    classes: 'bg-[#FFF3C8] dark:bg-[#E5CB90]/15 text-[#458393] dark:text-[#E5CB90] border-[#E5CB90] dark:border-[#E5CB90]/35',
  },
  completed: {
    label: 'Completed',
    dot: 'bg-[#458393]',
    classes: 'bg-[#458393]/12 text-[#458393] dark:text-[#B9CED3] border-[#458393]/30',
  },
  resolved: {
    label: 'Resolved',
    dot: 'bg-[#34A99D]',
    classes: 'bg-[#34A99D]/12 text-[#34A99D] border-[#34A99D]/30',
  },
  closed: {
    label: 'Closed',
    dot: 'bg-[#458393]/60',
    classes: 'bg-[#FFF3C8]/50 dark:bg-[#1D3840] text-[#458393] dark:text-[#B9CED3] border-[#E6D3A3] dark:border-[#2F5965]',
  },
  inactive: {
    label: 'Inactive',
    dot: 'bg-[#458393]/60',
    classes: 'bg-[#FFF3C8]/50 dark:bg-[#1D3840] text-[#458393] dark:text-[#B9CED3] border-[#E6D3A3] dark:border-[#2F5965]',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-rose-500',
    classes: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  taken_down: {
    label: 'Taken Down',
    dot: 'bg-rose-500',
    classes: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  sold_out: {
    label: 'Sold Out',
    dot: 'bg-rose-500',
    classes: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  open: {
    label: 'Available',
    dot: 'bg-[#34A99D]',
    classes: 'bg-[#34A99D]/12 text-[#34A99D] border-[#34A99D]/30',
  },
};

export default function StatusBadge({ status, label, className = '' }) {
  const key = (status || 'draft').toLowerCase();
  const cfg = STATUS_MAP[key] || {
    label: label || status || 'Unknown',
    dot: 'bg-slate-400',
    classes: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap',
        cfg.classes,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', cfg.dot)} />
      {label || cfg.label}
    </span>
  );
}
