import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'There are no items matching your criteria.',
  action,
}) {
  return (
    <div className="surface-card rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#FFF3C8] dark:bg-[#1D3840] border border-[#E5CB90] dark:border-[#2F5965] text-[#34A99D] dark:text-[#E5CB90] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-main">{title}</h3>
      <p className="text-sm text-muted max-w-md mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
