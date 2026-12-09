import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendDirection = 'up',
  accent = 'teal',
  className = '',
}) {
  const iconTone = {
    teal: 'bg-[#34A99D]/15 text-[#34A99D]',
    navy: 'bg-[#458393]/15 text-[#458393] dark:bg-[#458393]/30 dark:text-[#FFF3C8]',
    slate: 'bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90]/60 dark:border-[#2F5965]',
    rose: 'bg-rose-500/10 text-rose-500',
  };

  return (
    <div
      className={cn(
        'surface-card rounded-2xl p-5 sm:p-6 transition-colors duration-150 hover:border-[#34A99D]/60',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted truncate">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-main">{value}</p>
        </div>
        {Icon && (
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', iconTone[accent] || iconTone.teal)}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-medium',
                trendDirection === 'up' ? 'text-[#34A99D] dark:text-[#E5CB90]' : 'text-rose-500'
              )}
            >
              {trendDirection === 'up' ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              {trend}
            </span>
          ) : (
            <span />
          )}
          {subtitle && <span className="text-muted truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
