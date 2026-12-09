import { Pencil } from 'lucide-react';
import FormInput from '../common/FormInput';
import FileUpload from '../common/FileUpload';
import { cn } from '../../utils/helpers';

const COLOR_PRESETS = [
  { name: 'Ocean Petrol', bgColor: '#458393', textColor: '#FFF3C8', accentColor: '#E5CB90' },
  { name: 'Warm Cream', bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#34A99D' },
  { name: 'Warm Sand', bgColor: '#E5CB90', textColor: '#17323A', accentColor: '#458393' },
  { name: 'Crisp White', bgColor: '#FFFFFF', textColor: '#17323A', accentColor: '#34A99D' },
  { name: 'Fresh Teal', bgColor: '#34A99D', textColor: '#FFFFFF', accentColor: '#FFF3C8' },
];

export default function SectionInspectorPanel({ section, onUpdateSection, onOpenEditText, className = '' }) {
  if (!section) {
    return (
      <div className={cn('surface-card rounded-2xl p-6 text-sm text-muted text-center', className)}>
        Select a section in the preview to customize colors and layout.
      </div>
    );
  }

  const settings = section.settings || {};

  function updateSetting(key, value) {
    onUpdateSection(section.id, (sec) => ({
      ...sec,
      settings: { ...sec.settings, [key]: value },
    }));
  }

  function applyColorPreset(preset) {
    onUpdateSection(section.id, (sec) => ({
      ...sec,
      settings: {
        ...sec.settings,
        bgColor: preset.bgColor,
        textColor: preset.textColor,
        accentColor: preset.accentColor,
      },
    }));
  }

  return (
    <div className={cn('surface-card rounded-2xl p-4 space-y-4 xl:max-h-[calc(100vh-220px)] xl:overflow-y-auto', className)}>
      {/* Section Header + Direct Edit Text Action */}
      <div className="pb-3 border-b border-theme flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#34A99D] dark:text-[#E5CB90]">Design &amp; colors</p>
          <h3 className="text-sm font-semibold text-main truncate">{section.label}</h3>
        </div>
        <button type="button" onClick={() => onOpenEditText(section)} className="btn btn-primary btn-xs shrink-0">
          <Pencil className="w-3.5 h-3.5" />
          Edit text
        </button>
      </div>

      {/* Color Presets */}
      <div>
        <label className="block text-xs font-medium text-muted mb-2">Section color presets</label>
        <div className="flex flex-wrap gap-1.5">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyColorPreset(preset)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme text-xs hover:border-[#34A99D] transition cursor-pointer"
            >
              <span
                className="w-3 h-3 rounded-full border border-slate-400/40"
                style={{ backgroundColor: preset.bgColor }}
              />
              <span className="text-main">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Color Pickers */}
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-[11px] font-medium text-muted mb-1">Background</label>
          <input
            type="color"
            value={settings.bgColor || '#FFF3C8'}
            onChange={(e) => updateSetting('bgColor', e.target.value)}
            className="w-full h-9 rounded-lg border border-theme cursor-pointer bg-transparent p-0.5"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-muted mb-1">Text</label>
          <input
            type="color"
            value={settings.textColor || '#17323A'}
            onChange={(e) => updateSetting('textColor', e.target.value)}
            className="w-full h-9 rounded-lg border border-theme cursor-pointer bg-transparent p-0.5"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-muted mb-1">Accent</label>
          <input
            type="color"
            value={settings.accentColor || '#34A99D'}
            onChange={(e) => updateSetting('accentColor', e.target.value)}
            className="w-full h-9 rounded-lg border border-theme cursor-pointer bg-transparent p-0.5"
          />
        </div>
      </div>

      {/* Layout Options */}
      {section.type === 'hero' && (
        <div className="space-y-3 pt-2 border-t border-theme">
          <FormInput
            as="select"
            label="Hero layout"
            value={settings.layout || 'split-right'}
            onChange={(e) => updateSetting('layout', e.target.value)}
            options={[
              { value: 'split-right', label: 'Split — Image right' },
              { value: 'split-left', label: 'Split — Image left' },
              { value: 'centered', label: 'Centered stack' },
            ]}
          />
          <label className="flex items-center justify-between p-2.5 rounded-xl border border-theme cursor-pointer">
            <span className="text-xs font-medium text-main">Show cover image</span>
            <input
              type="checkbox"
              checked={settings.showImage !== false}
              onChange={(e) => updateSetting('showImage', e.target.checked)}
              className="w-4 h-4 rounded accent-[#34A99D]"
            />
          </label>
        </div>
      )}

      {(section.type === 'highlights' || section.type === 'speakers') && (
        <FormInput
          as="select"
          label="Grid columns"
          value={settings.layout || 'grid-3'}
          onChange={(e) => updateSetting('layout', e.target.value)}
          options={[
            { value: 'grid-3', label: '3 columns' },
            { value: 'grid-2', label: '2 columns' },
          ]}
        />
      )}

      {/* Typography & Spacing */}
      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-theme">
        <FormInput
          as="select"
          label="Font"
          value={settings.fontFamily || 'DM Sans'}
          onChange={(e) => updateSetting('fontFamily', e.target.value)}
          options={['DM Sans', 'Inter', 'Georgia']}
        />
        <FormInput
          as="select"
          label="Heading weight"
          value={settings.headingWeight || 'semibold'}
          onChange={(e) => updateSetting('headingWeight', e.target.value)}
          options={[
            { value: 'medium', label: 'Medium' },
            { value: 'semibold', label: 'Semibold' },
            { value: 'bold', label: 'Bold' },
          ]}
        />
        <FormInput
          as="select"
          label="Text size"
          value={settings.fontSize || 'md'}
          onChange={(e) => updateSetting('fontSize', e.target.value)}
          options={[
            { value: 'sm', label: 'Compact' },
            { value: 'md', label: 'Default' },
            { value: 'lg', label: 'Large' },
          ]}
        />
        <FormInput
          as="select"
          label="Spacing"
          value={settings.paddingY || 'normal'}
          onChange={(e) => updateSetting('paddingY', e.target.value)}
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'normal', label: 'Normal' },
            { value: 'spacious', label: 'Spacious' },
          ]}
        />
        <FormInput
          as="select"
          label="Card corners"
          value={settings.cardRadius || 'rounded'}
          onChange={(e) => updateSetting('cardRadius', e.target.value)}
          options={[
            { value: 'sharp', label: 'Subtle (8px)' },
            { value: 'rounded', label: 'Rounded (16px)' },
            { value: 'pill', label: 'Soft (24px)' },
          ]}
        />
        <FormInput
          as="select"
          label="Button style"
          value={settings.buttonStyle || 'primary-teal'}
          onChange={(e) => updateSetting('buttonStyle', e.target.value)}
          options={[
            { value: 'primary-teal', label: 'Teal Accent' },
            { value: 'ocean', label: 'Ocean Petrol' },
            { value: 'white', label: 'Warm Cream' },
            { value: 'outline', label: 'Outline' },
          ]}
        />
      </div>

      <FormInput
        as="select"
        label="Text alignment"
        value={settings.alignment || 'left'}
        onChange={(e) => updateSetting('alignment', e.target.value)}
        options={[
          { value: 'left', label: 'Left aligned' },
          { value: 'center', label: 'Center aligned' },
        ]}
      />

      {(section.type === 'hero' || section.type === 'speakers') && (
        <FileUpload
          label="Section image"
          value={settings.imageUrl || ''}
          onChange={(url) => updateSetting('imageUrl', url)}
          aspect="wide"
        />
      )}
    </div>
  );
}
