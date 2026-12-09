import { useState } from 'react';
import {
  Laptop,
  LayoutTemplate,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import Modal from '../common/Modal';
import LandingSectionRenderer from './LandingSectionRenderer';
import SectionOutlinePanel from './SectionOutlinePanel';
import SectionInspectorPanel from './SectionInspectorPanel';
import SectionContentModal from './SectionContentModal';
import { createDefaultLandingSections, LANDING_TEMPLATES, SECTION_LIBRARY } from '../../data/eventTemplates';
import { cn, generateId } from '../../utils/helpers';

function createBlankSection(type, event) {
  const template = createDefaultLandingSections(event).find((d) => d.type === type);
  if (template) return { ...template, id: generateId('sec') };

  const meta = SECTION_LIBRARY.find((s) => s.type === type);
  const defaultsByType = {
    highlights: { heading: 'Event Highlights', items: [{ title: 'Key Takeaway', description: 'What attendees will learn or experience.' }] },
    schedule: { heading: 'Program Schedule', items: [{ time: '10:00 AM', title: 'Opening Keynote', speaker: 'Host Team', track: 'Main Stage' }] },
    speakers: { heading: 'Featured Speakers', items: [{ name: 'Speaker Name', role: 'Role / Organization', avatar: '' }] },
    sponsors: { heading: 'Sponsors & Partners', items: [{ name: 'Partner Name', tier: 'Gold Partner' }] },
    faqs: { heading: 'Frequently Asked Questions', items: [{ question: 'Who can attend?', answer: 'Anyone interested can register for free.' }] },
  };

  return {
    id: generateId('sec'),
    type,
    label: meta?.label || type,
    visible: true,
    settings: {
      bgColor: '#FFF3C8',
      textColor: '#17323A',
      accentColor: '#34A99D',
      fontFamily: 'DM Sans',
      fontSize: 'md',
      headingWeight: 'semibold',
      cardRadius: 'rounded',
      buttonStyle: 'primary-teal',
      paddingY: 'normal',
      alignment: 'left',
      imageUrl: '',
    },
    content: defaultsByType[type] || { heading: meta?.label || 'New Section', items: [] },
  };
}

const PREVIEW_DEVICES = [
  { id: 'desktop', icon: Laptop, label: 'Desktop' },
  { id: 'tablet', icon: Tablet, label: 'Tablet' },
  { id: 'mobile', icon: Smartphone, label: 'Mobile' },
];

const PAGE_THEMES = [
  { id: 'cream', label: 'Warm Cream', primary: '#FFF3C8', alt: '#FFFFFF', text: '#17323A', accent: '#34A99D', btn: 'primary-teal' },
  { id: 'ocean', label: 'Ocean Teal', primary: '#458393', alt: '#FFF3C8', text: '#FFF3C8', altText: '#17323A', accent: '#E5CB90', altAccent: '#34A99D', btn: 'primary-teal' },
  { id: 'sand', label: 'Sand & Ivory', primary: '#E5CB90', alt: '#FFF3C8', text: '#17323A', accent: '#458393', btn: 'ocean' },
];

export default function LandingBuilderWorkspace({ sections = [], onChange, event = {}, onSave, saving = false }) {
  const [selectedId, setSelectedId] = useState(sections[0]?.id || null);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [mobilePanel, setMobilePanel] = useState('preview');
  const [expandedCanvas, setExpandedCanvas] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);

  const selectedSection = sections.find((s) => s.id === selectedId) || sections[0] || null;
  const editingSection = sections.find((s) => s.id === editingSectionId) || null;

  function updateSection(id, updater) {
    onChange(sections.map((sec) => (sec.id === id ? updater(sec) : sec)));
  }

  function moveSection(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    reorderSection(index, target);
  }

  function reorderSection(fromIndex, toIndex) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= sections.length || toIndex >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    onChange(copy);
  }

  function duplicateSection(section) {
    const idx = sections.findIndex((s) => s.id === section.id);
    const clone = {
      ...JSON.parse(JSON.stringify(section)),
      id: generateId('sec'),
      label: `${section.label} (Copy)`,
    };
    const next = [...sections];
    next.splice(idx + 1, 0, clone);
    onChange(next);
    setSelectedId(clone.id);
  }

  function addSection(type) {
    const created = createBlankSection(type, event);
    onChange([...sections, created]);
    setSelectedId(created.id);
    setAddModalOpen(false);
    setEditingSectionId(created.id);
  }

  function removeSection(id) {
    const next = sections.filter((s) => s.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id || null);
  }

  function toggleVisibility(id) {
    updateSection(id, (s) => ({ ...s, visible: s.visible === false }));
  }

  function resetTemplate() {
    const fresh = createDefaultLandingSections(event);
    onChange(fresh);
    setSelectedId(fresh[0]?.id || null);
  }

  function applyStarterTemplate(template) {
    const built = template.build(event);
    onChange(built);
    setSelectedId(built[0]?.id || null);
    setTemplateModalOpen(false);
  }

  function applyPageTheme(theme) {
    const themed = sections.map((sec, idx) => ({
      ...sec,
      settings: {
        ...sec.settings,
        bgColor: idx % 2 === 0 ? theme.primary : theme.alt,
        textColor: idx % 2 === 0 ? theme.text : (theme.altText || theme.text),
        accentColor: idx % 2 === 0 ? theme.accent : (theme.altAccent || theme.accent),
        buttonStyle: theme.btn,
      },
    }));
    onChange(themed);
  }

  const previewWidthClass =
    previewMode === 'mobile'
      ? 'w-full max-w-[375px] mx-auto border border-white/15 shadow-2xl'
      : previewMode === 'tablet'
        ? 'w-full max-w-[768px] mx-auto border border-white/15 shadow-2xl'
        : 'w-full';

  return (
    <div className="w-full space-y-4">
      {/* Studio Toolbar */}
      <div className="surface-card rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted mr-1">
            <Sparkles className="w-3.5 h-3.5 text-[#34A99D]" />
            Page theme:
          </span>
          {PAGE_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => applyPageTheme(theme)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme text-xs font-medium hover:border-[#34A99D] transition cursor-pointer"
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-[#458393]/40"
                style={{ backgroundColor: theme.primary }}
              />
              <span className="text-main">{theme.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFF3C8]/70 dark:bg-[#1D3840] border border-theme">
            {PREVIEW_DEVICES.map((device) => {
              const Icon = device.icon;
              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => setPreviewMode(device.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer',
                    previewMode === device.id ? 'bg-[#34A99D] text-white font-semibold' : 'text-muted hover:text-main'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{device.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setExpandedCanvas((v) => !v)}
            className="hidden xl:inline-flex btn btn-outline btn-xs"
          >
            {expandedCanvas ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {expandedCanvas ? 'Exit full width' : 'Full preview'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setTemplateModalOpen(true)} className="btn btn-outline btn-xs">
            <LayoutTemplate className="w-3.5 h-3.5" />
            Templates
          </button>
          <button type="button" onClick={() => setAddModalOpen(true)} className="btn btn-outline btn-xs">
            <Plus className="w-3.5 h-3.5" />
            Add section
          </button>
          <button type="button" onClick={resetTemplate} className="btn btn-outline btn-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          {onSave && (
            <button type="button" onClick={onSave} disabled={saving} className="btn btn-primary btn-xs">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save changes
            </button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Panel Switcher */}
      <div className="grid grid-cols-3 gap-2 xl:hidden">
        {[
          { id: 'sections', label: 'Sections' },
          { id: 'preview', label: 'Preview' },
          { id: 'settings', label: 'Design' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePanel(tab.id)}
            className={cn(
              'py-2.5 px-3 rounded-xl text-xs font-medium border transition cursor-pointer',
              mobilePanel === tab.id ? 'bg-[#34A99D] text-white border-[#34A99D] font-semibold' : 'surface-card text-muted'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Clean Full-Width Studio Grid */}
      <div
        className={cn(
          'grid grid-cols-1 gap-4 items-start',
          !expandedCanvas && 'xl:grid-cols-[220px_minmax(0,1fr)_310px]'
        )}
      >
        {!expandedCanvas && (
          <SectionOutlinePanel
            sections={sections}
            selectedId={selectedSection?.id}
            onSelect={(id) => {
              setSelectedId(id);
              setMobilePanel('settings');
            }}
            onMove={moveSection}
            onReorder={reorderSection}
            onDuplicate={duplicateSection}
            onToggleVisible={toggleVisibility}
            onRemove={removeSection}
            onOpenAddModal={() => setAddModalOpen(true)}
            className={cn(mobilePanel !== 'sections' && 'hidden xl:block')}
          />
        )}

        {/* Center Live Canvas */}
        <div
          className={cn(
            'w-full min-w-0 rounded-2xl border border-theme bg-[#FDF8E8] dark:bg-[#122328] overflow-hidden xl:max-h-[calc(100vh-220px)] xl:overflow-y-auto',
            mobilePanel !== 'preview' && 'hidden xl:block'
          )}
        >
          <div className="px-4 py-2.5 bg-white dark:bg-[#183037] border-b border-theme flex items-center justify-between gap-2 text-xs text-muted sticky top-0 z-30">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex gap-1 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5CB90]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#34A99D]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#458393]" />
              </span>
              <span className="truncate">/event/{event?.slug || 'preview'}</span>
            </div>
            <span className="hidden sm:inline shrink-0">Click &quot;Edit text&quot; on any section to update its content</span>
          </div>

          <div className={cn('bg-[#FDF8E8] dark:bg-[#122328]', previewMode === 'desktop' ? 'p-0 sm:p-3' : 'p-3 sm:p-5')}>
            <div className={cn('rounded-xl overflow-hidden transition-all duration-200 border border-theme', previewWidthClass)}>
              {sections.filter((s) => s.visible !== false).length === 0 ? (
                <div className="p-14 text-center text-muted text-sm">
                  No visible sections. Click &quot;Add section&quot; above to build your page.
                </div>
              ) : (
                sections.map((section, index) => (
                  <LandingSectionRenderer
                    key={section.id}
                    section={section}
                    event={event}
                    editable
                    selected={selectedSection?.id === section.id}
                    previewMode={previewMode}
                    canMoveUp={index > 0}
                    canMoveDown={index < sections.length - 1}
                    onSelect={(secId) => {
                      setSelectedId(secId);
                    }}
                    onEditText={(sec) => {
                      setSelectedId(sec.id);
                      setEditingSectionId(sec.id);
                    }}
                    onMoveUp={() => moveSection(index, -1)}
                    onMoveDown={() => moveSection(index, 1)}
                    onDelete={() => removeSection(section.id)}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {!expandedCanvas && (
          <SectionInspectorPanel
            section={selectedSection}
            onUpdateSection={updateSection}
            onOpenEditText={(sec) => setEditingSectionId(sec.id)}
            className={cn(mobilePanel !== 'settings' && 'hidden xl:block')}
          />
        )}
      </div>

      {/* Add Section Library Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add a page section"
        subtitle="Choose a section block to append and customize."
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SECTION_LIBRARY.map((lib) => (
            <button
              key={lib.type}
              type="button"
              onClick={() => addSection(lib.type)}
              className="p-4 rounded-xl border border-theme hover:border-[#34A99D] hover:bg-[#FFF3C8]/60 dark:hover:bg-[#213F48] text-left space-y-1 transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-main">{lib.label}</span>
                <Plus className="w-4 h-4 text-[#34A99D]" />
              </div>
              <p className="text-xs text-muted leading-relaxed">{lib.description}</p>
            </button>
          ))}
        </div>
      </Modal>

      {/* Starter Templates Modal */}
      <Modal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title="Choose a page template"
        subtitle="Apply a structured starter layout pre-filled with your event details."
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {LANDING_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyStarterTemplate(tpl)}
              className="p-4 rounded-xl border border-theme hover:border-[#34A99D] hover:bg-[#FFF3C8]/55 dark:hover:bg-[#213F48] text-left space-y-2 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-main">{tpl.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF3C8] dark:bg-[#1D3840] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90]/70 dark:border-[#2F5965]">
                  {tpl.badge}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">{tpl.description}</p>
            </button>
          ))}
        </div>
      </Modal>

      {/* Edit Section Text Modal */}
      <SectionContentModal
        section={editingSection}
        open={Boolean(editingSection)}
        onClose={() => setEditingSectionId(null)}
        onUpdateSection={updateSection}
      />
    </div>
  );
}
