import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Globe, Loader2, MapPin, Plus, Save, Video, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import {
  createDefaultFormFields,
  createDefaultLandingSections,
  createDefaultTickets,
  EVENT_CATEGORIES,
} from '../../data/eventTemplates';
import { makeBannerSvg, makeLogoSvg } from '../../utils/defaultCovers';
import { cn, formatDate, formatTime, getTicketTotals, readFileAsDataURL, slugify } from '../../utils/helpers';
import FormInput from '../../components/common/FormInput';
import FileUpload from '../../components/common/FileUpload';
import LandingBuilderWorkspace from '../../components/landing-builder/LandingBuilderWorkspace';
import FormBuilderWorkspace from '../../components/form-builder/FormBuilderWorkspace';
import TicketManagerWorkspace from '../../components/events/TicketManagerWorkspace';
import LandingSectionRenderer from '../../components/landing-builder/LandingSectionRenderer';

const TABS = [
  { id: 'details', label: '1. Event Details' },
  { id: 'landing', label: '2. Design Landing Page' },
  { id: 'form', label: '3. Registration Form' },
  { id: 'tickets', label: '4. Tickets & Publish' },
  { id: 'preview', label: 'Preview' },
];

function buildInitialDraft(existing, user) {
  if (existing) return { ...existing };

  const base = {
    name: '',
    description: '',
    category: EVENT_CATEGORIES[0],
    date: '2027-02-20',
    startTime: '10:00',
    endTime: '17:00',
    mode: 'offline',
    venue: '',
    meetingLink: '',
    organizerName: user?.name || 'Organization Team',
    contactEmail: user?.email || '',
    contactPhone: '',
    banner: '',
    logo: '',
    galleryImages: [],
    promoVideoUrl: '',
    maxRegistrations: 0,
    status: 'draft',
  };

  return {
    ...base,
    landingSections: createDefaultLandingSections(base),
    formFields: createDefaultFormFields(),
    tickets: createDefaultTickets('evt-draft'),
  };
}

function syncDetailsIntoSections(draft) {
  const banner = draft.banner || (draft.name ? makeBannerSvg(draft.name, draft.category) : '');
  const venueLabel =
    draft.mode === 'online' ? 'Online Virtual Room' : draft.venue || 'Event Venue';

  return (draft.landingSections || []).map((section) => {
    if (section.type === 'hero') {
      const hasDefaultHeadline =
        !section.content?.headline || section.content.headline === 'Your Event Title';
      const hasDefaultSub =
        !section.content?.subheadline ||
        section.content.subheadline === 'Share what your event is about and why attendees should join.';

      return {
        ...section,
        settings: {
          ...section.settings,
          imageUrl: section.settings?.imageUrl || banner,
        },
        content: {
          ...section.content,
          badge: draft.category || section.content?.badge,
          headline: hasDefaultHeadline && draft.name ? draft.name : section.content?.headline,
          subheadline: hasDefaultSub && draft.description ? draft.description : section.content?.subheadline,
        },
      };
    }

    if (section.type === 'about') {
      const hasDefaultBody =
        !section.content?.body ||
        section.content.body === 'Share what your event is about and why attendees should join.';
      return {
        ...section,
        content: {
          ...section.content,
          body: hasDefaultBody && draft.description ? draft.description : section.content?.body,
          stats: (section.content?.stats || []).map((st) =>
            st.label === 'Format'
              ? { ...st, value: draft.mode === 'online' ? 'Online' : 'In-Person' }
              : st
          ),
        },
      };
    }

    if (section.type === 'venue') {
      const hasDefaultVenue =
        !section.content?.venueName || section.content.venueName === 'Event Venue';
      return {
        ...section,
        content: {
          ...section.content,
          venueName: hasDefaultVenue ? venueLabel : section.content?.venueName,
        },
      };
    }

    if (section.type === 'contact') {
      return {
        ...section,
        content: {
          ...section.content,
          organizer: section.content?.organizer || draft.organizerName,
          email: section.content?.email || draft.contactEmail,
          phone: section.content?.phone || draft.contactPhone,
        },
      };
    }

    return section;
  });
}

export default function EventWizardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, createEvent, updateEvent } = useAppData();

  const existing = id ? events.find((e) => e.id === id) : null;
  const isEdit = Boolean(existing);

  const [activeTab, setActiveTab] = useState('details');
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(() => buildInitialDraft(existing, user));

  function updateField(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function validateForm() {
    if (!draft.name.trim()) {
      toast.error('Please enter an event name');
      return false;
    }
    if (!draft.description.trim()) {
      toast.error('Please enter a short description');
      return false;
    }
    if (!draft.date) {
      toast.error('Please select an event date');
      return false;
    }
    if (draft.mode === 'offline' && !draft.venue.trim()) {
      toast.error('Please enter the venue address');
      return false;
    }
    if (draft.mode === 'online' && !draft.meetingLink.trim()) {
      toast.error('Please enter the meeting link');
      return false;
    }
    return true;
  }

  function goToTab(tabId) {
    if (tabId !== 'details' && activeTab === 'details') {
      if (!draft.name.trim()) {
        toast.error('Enter your event name and details first');
        return;
      }
      setDraft((prev) => ({
        ...prev,
        landingSections: syncDetailsIntoSections(prev),
      }));
    }
    setActiveTab(tabId);
  }

  function handleContinueToDesign() {
    if (!validateForm()) return;
    setDraft((prev) => ({
      ...prev,
      landingSections: syncDetailsIntoSections(prev),
    }));
    setActiveTab('landing');
  }

  async function handleSubmit(targetStatus) {
    if (!validateForm()) {
      setActiveTab('details');
      return;
    }

    setSaving(true);
    try {
      const banner = draft.banner || makeBannerSvg(draft.name, draft.category);
      const logo = draft.logo || makeLogoSvg(draft.name.slice(0, 2));
      const payload = {
        ...draft,
        orgId: user?.orgId || 'org-1',
        slug: draft.slug || slugify(draft.name),
        banner,
        logo,
        status: targetStatus,
        landingSections: syncDetailsIntoSections({ ...draft, banner }),
      };

      if (isEdit) {
        const updated = await updateEvent(existing.id, payload, `Updated event (${targetStatus})`);
        toast.success(targetStatus === 'published' ? 'Event updated and published' : 'Draft saved');
        navigate(`/dashboard/events/${updated.id}`);
      } else {
        const created = await createEvent(payload);
        toast.success(targetStatus === 'published' ? 'Event published live' : 'Event saved as draft');
        navigate(`/dashboard/events/${created.id}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const { totalCapacity } = getTicketTotals(draft.tickets);
  const isWideBuilderTab = activeTab === 'landing' || activeTab === 'form' || activeTab === 'preview';

  return (
    <div className={cn('w-full space-y-6', !isWideBuilderTab && 'max-w-6xl mx-auto')}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-main">
            {isEdit ? `Edit: ${existing.name}` : 'Create new event'}
          </h2>
          <p className="text-sm text-muted mt-0.5">
            First enter your event details, then customize the landing page colors, layout, and registration form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => navigate('/dashboard/events')} className="btn btn-ghost btn-sm">
            Cancel
          </button>
          <button type="button" disabled={saving} onClick={() => handleSubmit('draft')} className="btn btn-outline btn-sm">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save draft
          </button>
          <button type="button" disabled={saving} onClick={() => handleSubmit('published')} className="btn btn-primary btn-sm">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            Publish event
          </button>
        </div>
      </div>

      {/* Step Tabs */}
      <div className="border-b border-theme overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => goToTab(tab.id)}
              className={cn(
                'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap',
                activeTab === tab.id
                  ? 'border-[#34A99D] text-[#34A99D] dark:text-[#E5CB90] dark:border-[#E5CB90]'
                  : 'border-transparent text-muted hover:text-main'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: Take all details first */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-main">Basic information</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Event name"
                  placeholder="e.g. Cloud & AI Summit 2026"
                  required
                  value={draft.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
                <FormInput
                  as="select"
                  label="Category"
                  required
                  value={draft.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  options={EVENT_CATEGORIES}
                />
              </div>

              <FormInput
                as="textarea"
                rows={4}
                label="Description"
                placeholder="What is this event about, and who should attend?"
                required
                value={draft.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </div>

            <div className="surface-card rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-main">Date, time &amp; location</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput
                  type="date"
                  label="Date"
                  required
                  value={draft.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
                <FormInput
                  type="time"
                  label="Start time"
                  required
                  value={draft.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                />
                <FormInput
                  type="time"
                  label="End time"
                  required
                  value={draft.endTime}
                  onChange={(e) => updateField('endTime', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-sm font-medium text-main mb-1.5">Format</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { value: 'offline', label: 'In-person', icon: MapPin },
                      { value: 'online', label: 'Online', icon: Video },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateField('mode', opt.value)}
                          className={cn(
                            'py-2.5 px-3 rounded-xl text-sm font-medium border flex items-center justify-center gap-2 transition cursor-pointer',
                            draft.mode === opt.value
                              ? 'bg-[#34A99D] text-white border-[#34A99D]'
                              : 'border-theme text-muted hover:text-main'
                          )}
                        >
                          <Icon className="w-4 h-4" />
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {draft.mode === 'offline' ? (
                  <FormInput
                    label="Venue address"
                    placeholder="e.g. Hall B, Civic Center"
                    required
                    value={draft.venue}
                    onChange={(e) => updateField('venue', e.target.value)}
                  />
                ) : (
                  <FormInput
                    label="Meeting link"
                    placeholder="https://meet.example.com/room"
                    required
                    value={draft.meetingLink}
                    onChange={(e) => updateField('meetingLink', e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-main">Organizer contact</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput
                  label="Organizer name"
                  value={draft.organizerName}
                  onChange={(e) => updateField('organizerName', e.target.value)}
                />
                <FormInput
                  type="email"
                  label="Contact email"
                  placeholder="events@org.com"
                  value={draft.contactEmail}
                  onChange={(e) => updateField('contactEmail', e.target.value)}
                />
                <FormInput
                  type="tel"
                  label="Contact phone"
                  placeholder="+1 (555) 010-2000"
                  value={draft.contactPhone}
                  onChange={(e) => updateField('contactPhone', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <h3 className="text-base font-semibold text-main">Event media</h3>

              <FileUpload
                label="Cover banner"
                value={draft.banner}
                onChange={(url) => updateField('banner', url)}
                aspect="wide"
                helpText="Shown on your hero banner and event cards"
              />

              <FileUpload
                label="Event badge / logo"
                value={draft.logo}
                onChange={(url) => updateField('logo', url)}
                aspect="square"
                helpText="Square icon shown in the event header"
              />

              <FormInput
                type="url"
                label="Promotional video link (optional)"
                placeholder="https://youtube.com/watch?v=..."
                value={draft.promoVideoUrl || ''}
                onChange={(e) => updateField('promoVideoUrl', e.target.value)}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-main">Gallery images (optional)</label>
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-[#34A99D] hover:underline cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    Add photo
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []).slice(0, 4);
                        const urls = await Promise.all(files.map((f) => readFileAsDataURL(f)));
                        updateField('galleryImages', [...(draft.galleryImages || []), ...urls].slice(0, 6));
                      }}
                    />
                  </label>
                </div>
                {(draft.galleryImages || []).length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {draft.galleryImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative rounded-lg overflow-hidden border border-theme">
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-16 object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              'galleryImages',
                              draft.galleryImages.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Remove gallery photo"
                          className="absolute top-1 right-1 p-0.5 rounded bg-black/70 text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-main">Next: Design your page</h3>
                <p className="text-xs text-muted mt-1">
                  Your details will automatically fill your landing page so you can pick colors, themes, and layout.
                </p>
              </div>

              <div className="pt-1 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleContinueToDesign}
                  className="btn btn-primary btn-md w-full"
                >
                  Next: Design Landing Page
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSubmit('published')}
                  className="btn btn-outline btn-md w-full"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                  Publish right away
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Design & Color Customization Landing Page */}
      {activeTab === 'landing' && (
        <div className="space-y-4">
          <LandingBuilderWorkspace
            sections={draft.landingSections}
            onChange={(secs) => updateField('landingSections', secs)}
            event={draft}
          />
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={() => setActiveTab('details')} className="btn btn-outline btn-sm">
              ← Back to Event Details
            </button>
            <button type="button" onClick={() => setActiveTab('form')} className="btn btn-primary btn-sm">
              Next: Registration Form
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Registration Form */}
      {activeTab === 'form' && (
        <div className="space-y-4">
          <FormBuilderWorkspace
            fields={draft.formFields}
            onChange={(flds) => updateField('formFields', flds)}
          />
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={() => setActiveTab('landing')} className="btn btn-outline btn-sm">
              ← Back to Design
            </button>
            <button type="button" onClick={() => setActiveTab('tickets')} className="btn btn-primary btn-sm">
              Next: Tickets &amp; Publish
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Tickets & Publish */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <TicketManagerWorkspace
            tickets={draft.tickets}
            onChange={(tkts) => updateField('tickets', tkts)}
            maxRegistrations={Number(draft.maxRegistrations || 0)}
            onMaxRegistrationsChange={(val) => updateField('maxRegistrations', val)}
          />
          <div className="surface-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <button type="button" onClick={() => setActiveTab('form')} className="btn btn-outline btn-sm">
              ← Back to Form
            </button>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => handleSubmit('draft')} disabled={saving} className="btn btn-outline btn-sm">
                Save draft
              </button>
              <button type="button" onClick={() => handleSubmit('published')} disabled={saving} className="btn btn-primary btn-sm">
                <Globe className="w-4 h-4" />
                {isEdit ? 'Save & publish' : 'Publish event'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Tab */}
      {activeTab === 'preview' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-main">{draft.name || 'Untitled Event'}</h3>
              <p className="text-sm text-muted mt-0.5">
                {formatDate(draft.date)} • {formatTime(draft.startTime)} • {totalCapacity} free seats
              </p>
            </div>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => handleSubmit('draft')} disabled={saving} className="btn btn-outline btn-sm">
                Save draft
              </button>
              <button type="button" onClick={() => handleSubmit('published')} disabled={saving} className="btn btn-primary btn-sm">
                Publish live
              </button>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-theme">
            {(draft.landingSections || []).map((section) => (
              <LandingSectionRenderer key={section.id} section={section} event={draft} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
