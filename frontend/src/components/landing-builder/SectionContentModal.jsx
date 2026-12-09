import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import FormInput from '../common/FormInput';
import FileUpload from '../common/FileUpload';

const LIST_ITEM_DEFAULTS = {
  highlights: { title: 'New Highlight', description: 'Describe key attendee takeaway.' },
  schedule: { time: '04:00 PM', title: 'Session Title', speaker: 'Speaker Name', track: 'Main Stage' },
  speakers: { name: 'Speaker Name', role: 'Role / Company', avatar: '' },
  sponsors: { name: 'Partner Name', tier: 'Partner Tier' },
  faqs: { question: 'Frequently asked question?', answer: 'Provide a clear answer for attendees.' },
};

const LIST_SECTION_FIELDS = {
  highlights: [
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', as: 'textarea' },
  ],
  schedule: [
    { key: 'time', label: 'Time' },
    { key: 'title', label: 'Session title' },
    { key: 'speaker', label: 'Speaker' },
    { key: 'track', label: 'Stage / track' },
  ],
  speakers: [
    { key: 'name', label: 'Speaker name' },
    { key: 'role', label: 'Role / company' },
  ],
  sponsors: [
    { key: 'name', label: 'Sponsor name' },
    { key: 'tier', label: 'Tier' },
  ],
  faqs: [
    { key: 'question', label: 'Question' },
    { key: 'answer', label: 'Answer', as: 'textarea' },
  ],
};

export default function SectionContentModal({ section, open, onClose, onUpdateSection }) {
  if (!section) return null;

  const content = section.content || {};
  const listSchema = LIST_SECTION_FIELDS[section.type];

  function updateContent(key, value) {
    onUpdateSection(section.id, (sec) => ({
      ...sec,
      content: { ...sec.content, [key]: value },
    }));
  }

  function updateListItem(idx, field, value) {
    const items = [...(content.items || [])];
    items[idx] = { ...items[idx], [field]: value };
    updateContent('items', items);
  }

  function addListItem() {
    const items = [...(content.items || [])];
    items.push(LIST_ITEM_DEFAULTS[section.type] || { title: 'Item' });
    updateContent('items', items);
  }

  function removeListItem(idx) {
    updateContent(
      'items',
      (content.items || []).filter((_, i) => i !== idx)
    );
  }

  function updateAboutStat(idx, key, val) {
    const stats = [...(content.stats || [])];
    stats[idx] = { ...stats[idx], [key]: val };
    updateContent('stats', stats);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit ${section.label}`}
      subtitle="Update text, headings, and items for this section."
      size="lg"
      footer={
        <button type="button" onClick={onClose} className="btn btn-primary btn-sm">
          Done editing
        </button>
      }
    >
      <div className="space-y-4">
        {section.type === 'hero' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Badge / Category tag"
                value={content.badge || ''}
                onChange={(e) => updateContent('badge', e.target.value)}
              />
              <FormInput
                label="Headline"
                value={content.headline || ''}
                onChange={(e) => updateContent('headline', e.target.value)}
              />
            </div>
            <FormInput
              as="textarea"
              rows={3}
              label="Subheadline"
              value={content.subheadline || ''}
              onChange={(e) => updateContent('subheadline', e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Primary button text"
                value={content.ctaText || ''}
                onChange={(e) => updateContent('ctaText', e.target.value)}
              />
              <FormInput
                label="Secondary button text"
                value={content.secondaryCtaText || ''}
                onChange={(e) => updateContent('secondaryCtaText', e.target.value)}
              />
            </div>
          </>
        )}

        {section.type === 'about' && (
          <>
            <FormInput
              label="Heading"
              value={content.heading || ''}
              onChange={(e) => updateContent('heading', e.target.value)}
            />
            <FormInput
              as="textarea"
              rows={4}
              label="Description"
              value={content.body || ''}
              onChange={(e) => updateContent('body', e.target.value)}
            />
            <div className="space-y-2.5 pt-2 border-t border-theme">
              <span className="text-xs font-semibold text-muted">Highlight stats</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(content.stats || []).map((st, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-theme space-y-2">
                    <FormInput
                      label="Value"
                      value={st.value || ''}
                      onChange={(e) => updateAboutStat(idx, 'value', e.target.value)}
                    />
                    <FormInput
                      label="Label"
                      value={st.label || ''}
                      onChange={(e) => updateAboutStat(idx, 'label', e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {section.type === 'venue' && (
          <>
            <FormInput
              label="Heading"
              value={content.heading || ''}
              onChange={(e) => updateContent('heading', e.target.value)}
            />
            <FormInput
              label="Venue name / Virtual room"
              value={content.venueName || ''}
              onChange={(e) => updateContent('venueName', e.target.value)}
            />
            <FormInput
              as="textarea"
              rows={3}
              label="Instructions"
              value={content.instructions || ''}
              onChange={(e) => updateContent('instructions', e.target.value)}
            />
            <FormInput
              label="Access note"
              value={content.mapNote || ''}
              onChange={(e) => updateContent('mapNote', e.target.value)}
            />
          </>
        )}

        {section.type === 'contact' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Heading"
              value={content.heading || ''}
              onChange={(e) => updateContent('heading', e.target.value)}
            />
            <FormInput
              label="Organizer name"
              value={content.organizer || ''}
              onChange={(e) => updateContent('organizer', e.target.value)}
            />
            <FormInput
              label="Email"
              value={content.email || ''}
              onChange={(e) => updateContent('email', e.target.value)}
            />
            <FormInput
              label="Phone"
              value={content.phone || ''}
              onChange={(e) => updateContent('phone', e.target.value)}
            />
          </div>
        )}

        {listSchema && (
          <div className="space-y-4">
            <FormInput
              label="Section heading"
              value={content.heading || ''}
              onChange={(e) => updateContent('heading', e.target.value)}
            />

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-main">Items</span>
              <button type="button" onClick={addListItem} className="btn btn-outline btn-xs">
                <Plus className="w-3.5 h-3.5" />
                Add item
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(content.items || []).map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-theme space-y-2.5 relative">
                  <button
                    type="button"
                    onClick={() => removeListItem(idx)}
                    aria-label="Remove item"
                    className="absolute top-3 right-3 text-rose-500 hover:bg-rose-500/10 p-1 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {listSchema.map((field) => (
                    <FormInput
                      key={field.key}
                      as={field.as || 'input'}
                      rows={2}
                      label={field.label}
                      value={item[field.key] || ''}
                      onChange={(e) => updateListItem(idx, field.key, e.target.value)}
                    />
                  ))}
                  {section.type === 'speakers' && (
                    <FileUpload
                      label="Speaker photo"
                      value={item.avatar || ''}
                      onChange={(url) => updateListItem(idx, 'avatar', url)}
                      aspect="square"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
