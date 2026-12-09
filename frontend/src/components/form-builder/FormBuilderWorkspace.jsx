import { useState } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckSquare,
  ChevronDownSquare,
  CircleDot,
  GripVertical,
  Hash,
  Loader2,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import FormInput from '../common/FormInput';
import { createDefaultFormFields } from '../../data/eventTemplates';
import { cn, generateId } from '../../utils/helpers';

const FIELD_TYPES = [
  { type: 'text', label: 'Short Text', icon: Type },
  { type: 'textarea', label: 'Long Text', icon: AlignLeft },
  { type: 'email', label: 'Email', icon: Mail },
  { type: 'phone', label: 'Phone', icon: Phone },
  { type: 'number', label: 'Number', icon: Hash },
  { type: 'dropdown', label: 'Dropdown', icon: ChevronDownSquare },
  { type: 'radio', label: 'Radio', icon: CircleDot },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare },
  { type: 'date', label: 'Date', icon: Calendar },
  { type: 'file', label: 'File Upload', icon: Upload },
];

const OPTION_BASED_TYPES = ['dropdown', 'radio', 'checkbox'];

function FieldPropertyEditor({ field, onUpdate }) {
  if (!field) {
    return <p className="text-sm text-muted py-6 text-center">Select a field to edit its properties.</p>;
  }

  function addOption() {
    const next = [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`];
    onUpdate(field.id, { options: next });
  }

  function renameOption(index, value) {
    const next = [...(field.options || [])];
    next[index] = value;
    onUpdate(field.id, { options: next });
  }

  function removeOption(index) {
    const next = (field.options || []).filter((_, i) => i !== index);
    onUpdate(field.id, { options: next });
  }

  return (
    <div className="space-y-3.5">
      <FormInput
        label="Field label"
        value={field.label}
        onChange={(e) => onUpdate(field.id, { label: e.target.value })}
      />
      <FormInput
        label="Placeholder"
        value={field.placeholder || ''}
        onChange={(e) => onUpdate(field.id, { placeholder: e.target.value })}
      />
      <FormInput
        label="Help text"
        value={field.helpText || ''}
        onChange={(e) => onUpdate(field.id, { helpText: e.target.value })}
      />

      <label className="flex items-center justify-between p-3 rounded-xl border border-theme cursor-pointer">
        <span className="text-sm font-medium text-main">Required field</span>
        <input
          type="checkbox"
          checked={Boolean(field.required)}
          onChange={(e) => onUpdate(field.id, { required: e.target.checked })}
          className="w-4 h-4 rounded accent-[#34A99D]"
        />
      </label>

      {field.type === 'file' && (
        <FormInput
          label="Accepted file types"
          placeholder="image/*,.pdf"
          value={field.accept || 'image/*,.pdf'}
          onChange={(e) => onUpdate(field.id, { accept: e.target.value })}
          helpText="Comma-separated extensions or MIME types (max 2MB)"
        />
      )}

      {(field.type === 'text' || field.type === 'textarea') && (
        <div className="grid grid-cols-2 gap-2.5">
          <FormInput
            type="number"
            min={0}
            label="Min length"
            placeholder="0"
            value={field.minLength || ''}
            onChange={(e) => onUpdate(field.id, { minLength: e.target.value })}
          />
          <FormInput
            type="number"
            min={1}
            label="Max length"
            placeholder="200"
            value={field.maxLength || ''}
            onChange={(e) => onUpdate(field.id, { maxLength: e.target.value })}
          />
        </div>
      )}

      {field.type === 'number' && (
        <div className="grid grid-cols-2 gap-2.5">
          <FormInput
            type="number"
            label="Min value"
            placeholder="0"
            value={field.min ?? ''}
            onChange={(e) => onUpdate(field.id, { min: e.target.value })}
          />
          <FormInput
            type="number"
            label="Max value"
            placeholder="100"
            value={field.max ?? ''}
            onChange={(e) => onUpdate(field.id, { max: e.target.value })}
          />
        </div>
      )}

      {OPTION_BASED_TYPES.includes(field.type) && (
        <div className="space-y-2.5 pt-3 border-t border-theme">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-main">Choices</span>
            <button type="button" onClick={addOption} className="btn btn-outline btn-xs">
              <Plus className="w-3.5 h-3.5" />
              Add option
            </button>
          </div>
          <div className="space-y-2">
            {(field.options || []).map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => renameOption(idx, e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#1D3840] border border-theme text-main"
                />
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  aria-label="Remove option"
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldPreviewItem({ field }) {
  if (field.type === 'dropdown') {
    return (
      <FormInput
        as="select"
        label={field.label}
        required={field.required}
        helpText={field.helpText}
        options={[
          { value: '', label: field.placeholder || `Select ${field.label}` },
          ...(field.options || []).map((o) => ({ value: o, label: o })),
        ]}
      />
    );
  }

  if (field.type === 'radio' || field.type === 'checkbox') {
    const inputType = field.type;
    const hasOptions = (field.options || []).length > 0;

    return (
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-main">
          {field.label}
          {field.required && <span className="text-rose-500 ml-1">*</span>}
        </label>
        {hasOptions ? (
          <div className="flex flex-wrap gap-2">
            {field.options.map((opt) => (
              <label key={opt} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-theme text-xs">
                <input type={inputType} name={`preview-${field.id}`} />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        ) : (
          <label className="inline-flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" />
            <span>{field.placeholder || 'Check to confirm'}</span>
          </label>
        )}
      </div>
    );
  }

  if (field.type === 'file') {
    return (
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-main">
          {field.label}
          {field.required && <span className="text-rose-500 ml-1">*</span>}
        </label>
        <div className="rounded-xl border border-dashed border-[#E5CB90] dark:border-[#2F5965] bg-[#FFF3C8]/40 dark:bg-[#1D3840] p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#FFF3C8] dark:bg-[#122328] border border-[#E5CB90] text-[#34A99D] flex items-center justify-center shrink-0">
            <Upload className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-main truncate">
              {field.placeholder || 'Choose a file to upload'}
            </p>
            <p className="text-[11px] text-muted">
              Accepted: {field.accept || 'image/*,.pdf'} • Max 2MB
            </p>
          </div>
        </div>
        {field.helpText && <p className="text-xs text-muted">{field.helpText}</p>}
      </div>
    );
  }

  return (
    <FormInput
      as={field.type === 'textarea' ? 'textarea' : 'input'}
      type={field.type === 'phone' ? 'tel' : field.type}
      label={field.label}
      placeholder={field.placeholder}
      helpText={field.helpText}
      required={field.required}
      readOnly
    />
  );
}

export default function FormBuilderWorkspace({ fields = [], onChange, onSave, saving = false }) {
  const [selectedId, setSelectedId] = useState(fields[0]?.id || null);
  const [activeTab, setActiveTab] = useState('builder');
  const [dragFieldIndex, setDragFieldIndex] = useState(null);
  const [dropFieldIndex, setDropFieldIndex] = useState(null);
  const selectedField = fields.find((f) => f.id === selectedId) || fields[0] || null;

  function addField(type, insertAtIndex = null) {
    const meta = FIELD_TYPES.find((t) => t.type === type);
    const created = {
      id: generateId('fld'),
      type,
      label: `New ${meta?.label || 'Field'}`,
      placeholder: type === 'file' ? 'Upload PDF or image (max 2MB)' : `Enter ${meta?.label?.toLowerCase() || 'value'}`,
      helpText: '',
      required: false,
      accept: type === 'file' ? 'image/*,.pdf' : undefined,
      options: OPTION_BASED_TYPES.includes(type) ? ['Option 1', 'Option 2', 'Option 3'] : [],
    };
    if (insertAtIndex !== null && insertAtIndex >= 0 && insertAtIndex <= fields.length) {
      const next = [...fields];
      next.splice(insertAtIndex, 0, created);
      onChange(next);
    } else {
      onChange([...fields, created]);
    }
    setSelectedId(created.id);
  }

  function updateField(id, patch) {
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function reorderField(fromIndex, toIndex) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= fields.length || toIndex >= fields.length) return;
    const next = [...fields];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    onChange(next);
  }

  function moveField(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    reorderField(index, target);
  }

  function deleteField(id) {
    const next = fields.filter((f) => f.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id || null);
  }

  function resetToDefaults() {
    const fresh = createDefaultFormFields();
    onChange(fresh);
    setSelectedId(fresh[0]?.id || null);
  }

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-main">Registration fields ({fields.length})</h3>
          <p className="text-xs text-muted">Add, reorder, and mark fields required for attendees.</p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={resetToDefaults} className="btn btn-outline btn-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset defaults
          </button>
          {onSave && (
            <button type="button" onClick={onSave} disabled={saving} className="btn btn-primary btn-xs">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save form
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:hidden">
        {[
          { id: 'builder', label: 'Fields & Settings' },
          { id: 'preview', label: 'Live Preview' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'py-2 rounded-xl text-xs font-medium border cursor-pointer',
              activeTab === tab.id ? 'bg-[#34A99D] text-white border-[#34A99D] font-semibold' : 'surface-card text-muted'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={cn('lg:col-span-7 space-y-5', activeTab !== 'builder' && 'hidden lg:block')}>
          <div className="surface-card rounded-2xl p-4">
            <h4 className="text-xs font-semibold text-muted mb-3">Add field type (click or drag)</h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {FIELD_TYPES.map((ft) => {
                const Icon = ft.icon;
                return (
                  <button
                    key={ft.type}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-field-type', ft.type);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => addField(ft.type)}
                    className="p-2.5 rounded-xl border border-theme hover:border-[#34A99D] hover:bg-[#FFF3C8]/50 dark:hover:bg-[#213F48] flex flex-col items-center gap-1.5 text-center transition cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#34A99D]" />
                    <span className="text-xs font-medium text-main">{ft.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div
              className="md:col-span-6 surface-card rounded-2xl p-4 space-y-2 max-h-[520px] overflow-y-auto"
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('application/x-field-type')) {
                  e.preventDefault();
                }
              }}
              onDrop={(e) => {
                const newType = e.dataTransfer.getData('application/x-field-type');
                if (newType) {
                  e.preventDefault();
                  addField(newType);
                }
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-muted">Form structure</h4>
                <span className="text-[11px] text-muted">Drag to reorder</span>
              </div>
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  draggable
                  onDragStart={(e) => {
                    setDragFieldIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(idx));
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dropFieldIndex !== idx) setDropFieldIndex(idx);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const newType = e.dataTransfer.getData('application/x-field-type');
                    if (newType) {
                      addField(newType, idx);
                    } else {
                      const from = dragFieldIndex !== null ? dragFieldIndex : Number(e.dataTransfer.getData('text/plain'));
                      if (!Number.isNaN(from)) reorderField(from, idx);
                    }
                    setDragFieldIndex(null);
                    setDropFieldIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragFieldIndex(null);
                    setDropFieldIndex(null);
                  }}
                  onClick={() => setSelectedId(field.id)}
                  className={cn(
                    'p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition select-none',
                    selectedField?.id === field.id
                      ? 'border-[#34A99D] bg-[#FFF3C8]/65 dark:bg-[#34A99D]/15'
                      : 'border-theme hover:border-[#34A99D]/50',
                    dropFieldIndex === idx && dragFieldIndex !== idx && 'ring-2 ring-[#34A99D]/40 border-[#34A99D]',
                    dragFieldIndex === idx && 'opacity-60'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-muted shrink-0 cursor-grab" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-main truncate">
                        {field.label}
                        {field.required && <span className="text-rose-500 ml-1">*</span>}
                      </p>
                      <p className="text-xs text-muted capitalize">{field.type}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => moveField(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] disabled:opacity-30 cursor-pointer"
                      aria-label="Move field up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                      className="p-1 rounded hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] disabled:opacity-30 cursor-pointer"
                      aria-label="Move field down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteField(field.id)}
                      className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      aria-label="Delete field"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="md:col-span-6 surface-card rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted">Field properties</h4>
              <FieldPropertyEditor field={selectedField} onUpdate={updateField} />
            </div>
          </div>
        </div>

        <div className={cn('lg:col-span-5 surface-card rounded-2xl p-5 space-y-4', activeTab !== 'preview' && 'hidden lg:block')}>
          <div className="pb-3 border-b border-theme">
            <h4 className="text-base font-semibold text-main">Attendee form preview</h4>
            <p className="text-xs text-muted mt-0.5">Live view of what registrants will fill out</p>
          </div>
          <div className="space-y-4">
            {fields.map((field) => (
              <FieldPreviewItem key={field.id} field={field} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
