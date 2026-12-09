import { ArrowUpDown } from 'lucide-react';
import { cn } from '../../utils/helpers';
import EmptyState from './EmptyState';

export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  sortKey,
  sortDir,
  onSort,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  onRowClick,
  className = '',
}) {
  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={cn('w-full overflow-x-auto rounded-2xl border border-theme surface-card', className)}>
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="border-b border-theme bg-[#FFF3C8]/70 dark:bg-[#1D3840]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-muted whitespace-nowrap',
                  col.align === 'right' && 'text-right',
                  col.sortable && 'cursor-pointer select-none hover:text-main'
                )}
                onClick={() => col.sortable && onSort && onSort(col.key)}
              >
                <div
                  className={cn(
                    'inline-flex items-center gap-1.5',
                    col.align === 'right' && 'justify-end w-full'
                  )}
                >
                  <span>{col.label}</span>
                  {col.sortable && (
                    <ArrowUpDown
                      className={cn(
                        'w-3.5 h-3.5',
                        sortKey === col.key ? 'text-[#34A99D] dark:text-[#E5CB90]' : 'opacity-40'
                      )}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E6D3A3] dark:divide-[#2F5965]">
          {data.map((row) => (
            <tr
              key={row[keyField]}
              onClick={() => onRowClick && onRowClick(row)}
              className={cn(
                'transition-colors hover:bg-[#FFF3C8]/55 dark:hover:bg-[#213F48]',
                onRowClick && 'cursor-pointer'
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'py-3.5 px-4 text-sm text-main align-middle',
                    col.align === 'right' && 'text-right',
                    col.cellClassName
                  )}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
