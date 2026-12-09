import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function SectionOutlinePanel({
  sections,
  selectedId,
  onSelect,
  onMove,
  onReorder,
  onToggleVisible,
  onDuplicate,
  onRemove,
  onOpenAddModal,
  className = '',
}) {
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  return (
    <div className={cn('surface-card rounded-2xl p-4 space-y-4 xl:max-h-[calc(100vh-220px)] xl:overflow-y-auto', className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Sections ({sections.length})
          </h3>
          <p className="text-[11px] text-muted mt-0.5">Drag to reorder</p>
        </div>
        <button type="button" onClick={onOpenAddModal} className="btn btn-primary btn-xs">
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      <div className="space-y-1.5">
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            draggable
            onDragStart={(e) => {
              setDragIndex(idx);
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', String(idx));
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (overIndex !== idx) setOverIndex(idx);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const from = dragIndex !== null ? dragIndex : Number(e.dataTransfer.getData('text/plain'));
              if (!Number.isNaN(from) && onReorder) {
                onReorder(from, idx);
              }
              setDragIndex(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            onClick={() => onSelect(sec.id)}
            className={cn(
              'p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition select-none',
              selectedId === sec.id
                ? 'border-[#34A99D] bg-[#FFF3C8]/65 dark:bg-[#34A99D]/15'
                : 'border-theme hover:border-[#34A99D]/50',
              overIndex === idx && dragIndex !== idx && 'ring-2 ring-[#34A99D]/40 border-[#34A99D]',
              dragIndex === idx && 'opacity-60'
            )}
          >
            <div className="flex items-center gap-2 min-w-0">
              <GripVertical className="w-3.5 h-3.5 text-muted shrink-0 cursor-grab" aria-hidden="true" />
              <div className="min-w-0">
                <p className={cn('text-xs font-medium truncate', sec.visible === false ? 'text-muted line-through' : 'text-main')}>
                  {sec.label}
                </p>
                <p className="text-[11px] text-muted capitalize">{sec.type}</p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => onMove(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMove(idx, 1)}
                disabled={idx === sections.length - 1}
                title="Move down"
                className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(sec)}
                title="Duplicate section"
                className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] text-muted hover:text-main cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleVisible(sec.id)}
                title={sec.visible === false ? 'Show section' : 'Hide section'}
                className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] cursor-pointer"
              >
                {sec.visible === false ? (
                  <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-muted" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onRemove(sec.id)}
                title="Remove section"
                className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
