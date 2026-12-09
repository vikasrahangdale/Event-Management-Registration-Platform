import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../utils/helpers';
import {
  AboutSectionView,
  ContactSectionView,
  FaqSectionView,
  HeroSectionView,
  HighlightsSectionView,
  ScheduleSectionView,
  SpeakersSectionView,
  SponsorsSectionView,
  VenueSectionView,
} from './sectionViews';

const PADDING_MAP = {
  compact: 'py-8 sm:py-10',
  normal: 'py-12 sm:py-16',
  spacious: 'py-16 sm:py-24',
};

const FONT_SIZE_MAP = {
  sm: { heading: 'text-xl sm:text-2xl', body: 'text-sm' },
  md: { heading: 'text-2xl sm:text-3xl', body: 'text-sm sm:text-base' },
  lg: { heading: 'text-3xl sm:text-5xl', body: 'text-base sm:text-lg' },
};

const WEIGHT_MAP = {
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const SECTION_COMPONENTS = {
  hero: HeroSectionView,
  about: AboutSectionView,
  highlights: HighlightsSectionView,
  schedule: ScheduleSectionView,
  speakers: SpeakersSectionView,
  sponsors: SponsorsSectionView,
  venue: VenueSectionView,
  faqs: FaqSectionView,
  contact: ContactSectionView,
};

export default function LandingSectionRenderer({
  section,
  event,
  editable = false,
  selected = false,
  onSelect,
  onEditText,
  onMoveUp,
  onMoveDown,
  onDelete,
  canMoveUp = false,
  canMoveDown = false,
  onRegisterClick,
  previewMode = 'desktop',
}) {
  if (!section || section.visible === false) return null;

  const SectionView = SECTION_COMPONENTS[section.type];
  if (!SectionView) return null;

  const settings = section.settings || {};
  const content = section.content || {};
  const paddingClass = PADDING_MAP[settings.paddingY || 'normal'];
  const fontSizes = FONT_SIZE_MAP[settings.fontSize || 'md'];
  const headingWeightClass = WEIGHT_MAP[settings.headingWeight || 'semibold'];
  const alignClass = settings.alignment === 'center' ? 'text-center items-center' : 'text-left items-start';

  const containerStyle = {
    backgroundColor: settings.bgColor || '#FFF3C8',
    color: settings.textColor || '#17323A',
    fontFamily: settings.fontFamily || 'DM Sans',
  };

  return (
    <section
      style={containerStyle}
      onClick={(e) => {
        if (editable && onSelect) {
          e.stopPropagation();
          onSelect(section.id);
        }
      }}
      className={cn(
        'group/sec relative transition-all border-b border-[#E5CB90]/45',
        paddingClass,
        editable && 'cursor-pointer hover:outline-2 hover:outline-[#34A99D] hover:-outline-offset-2',
        selected && 'outline-2 outline-[#34A99D] -outline-offset-2'
      )}
    >
      {editable && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'absolute top-3 right-3 z-20 flex items-center gap-1 p-1 rounded-xl bg-[#458393]/95 text-[#FFF3C8] border border-[#E5CB90]/50 shadow-lg transition-opacity',
            selected ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover/sec:opacity-100'
          )}
        >
          <span className="px-2 text-[11px] font-medium text-[#FFF3C8] hidden sm:inline">
            {section.label}
          </span>
          {onEditText && (
            <button
              type="button"
              onClick={() => onEditText(section)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF3C8] hover:bg-[#E5CB90] text-[#17323A] text-xs font-semibold cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit text
            </button>
          )}
          {onMoveUp && (
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={onMoveUp}
              title="Move up"
              className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={onMoveDown}
              title="Move down"
              className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete section"
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionView
          content={content}
          settings={settings}
          event={event}
          editable={editable}
          onRegisterClick={onRegisterClick}
          alignClass={alignClass}
          fontSizes={fontSizes}
          headingWeightClass={headingWeightClass}
          previewMode={previewMode}
        />
      </div>
    </section>
  );
}
