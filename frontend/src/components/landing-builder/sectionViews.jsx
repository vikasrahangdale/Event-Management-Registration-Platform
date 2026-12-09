import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Video,
} from 'lucide-react';
import { cn, formatDate, formatTime } from '../../utils/helpers';

const RADIUS_MAP = {
  sharp: 'rounded-lg',
  rounded: 'rounded-2xl',
  pill: 'rounded-3xl',
};

function isLightBg(hex) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#') || hex.length < 7) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function getCardSurfaceClass(settings) {
  return isLightBg(settings?.bgColor)
    ? 'bg-white/80 border border-[#E5CB90] shadow-xs'
    : 'bg-white/10 border border-white/15';
}

export function getButtonClasses(style) {
  if (style === 'white') {
    return 'bg-[#FFF3C8] hover:bg-[#E5CB90] text-[#17323A] font-semibold border border-[#E5CB90]';
  }
  if (style === 'ocean') {
    return 'bg-[#458393] hover:bg-[#386D7B] text-white font-semibold border border-[#458393]';
  }
  if (style === 'outline') {
    return 'bg-transparent hover:bg-black/5 border border-current font-medium';
  }
  return 'bg-[#34A99D] hover:bg-[#2A8F84] text-white font-semibold border border-[#34A99D]';
}

function getGridCols(layout, previewMode, defaultCols = 3) {
  if (previewMode === 'mobile') return 'grid-cols-1';
  if (layout === 'grid-2') return 'grid-cols-1 sm:grid-cols-2';
  if (previewMode === 'tablet') return 'grid-cols-1 sm:grid-cols-2';
  return defaultCols === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

function HeroMediaFrame({ src, alt, radiusClass, accentColor, cardSurface }) {
  if (!src) {
    return (
      <div
        className={cn(
          'w-full h-56 sm:h-72 flex flex-col items-center justify-center gap-2 text-center p-6',
          cardSurface,
          radiusClass
        )}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${accentColor}1F`, color: accentColor }}
        >
          <ImageIcon className="w-5 h-5" />
        </div>
        <p className="text-xs font-medium opacity-75">Upload a cover image in Section Settings</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden', cardSurface, radiusClass)}>
      <img src={src} alt={alt} className="w-full h-56 sm:h-72 object-cover" />
    </div>
  );
}

export function HeroSectionView({
  content,
  settings,
  event,
  editable,
  onRegisterClick,
  alignClass,
  fontSizes,
  headingWeightClass,
  previewMode,
}) {
  const isMobile = previewMode === 'mobile';
  const layout = settings.layout || 'split-right';
  const showImage = settings.showImage !== false;
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const coverSrc = settings.imageUrl || event?.banner || '';
  const cardSurface = getCardSurfaceClass(settings);

  const isCentered = layout === 'centered';
  const mediaFirst = layout === 'split-left';
  const effectiveAlign = isCentered ? 'text-center items-center' : alignClass;

  const textBlock = (
    <div
      className={cn(
        'flex flex-col gap-5',
        !isMobile && !isCentered && showImage ? 'lg:col-span-7' : 'max-w-3xl mx-auto w-full',
        effectiveAlign
      )}
    >
      {content.badge && (
        <span
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border w-fit"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
            borderColor: `${accent}40`,
          }}
        >
          {content.badge}
        </span>
      )}

      <h1 className={cn(headingWeightClass, 'tracking-tight leading-[1.12]', isMobile ? 'text-2xl' : fontSizes.heading)}>
        {content.headline || event?.name || 'Your Event Title'}
      </h1>

      <p className={cn('opacity-80 max-w-2xl leading-relaxed', fontSizes.body)}>
        {content.subheadline || event?.description}
      </p>

      {event && (
        <div
          className={cn(
            'flex flex-wrap gap-2.5 text-xs sm:text-sm opacity-90',
            (isCentered || settings.alignment === 'center') && 'justify-center'
          )}
        >
          <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg', cardSurface)}>
            <Calendar className="w-4 h-4" style={{ color: accent }} />
            {formatDate(event.date)}
          </span>
          <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg', cardSurface)}>
            <Clock className="w-4 h-4" style={{ color: accent }} />
            {formatTime(event.startTime)} – {formatTime(event.endTime)}
          </span>
          <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg', cardSurface)}>
            {event.mode === 'online' ? (
              <Video className="w-4 h-4" style={{ color: accent }} />
            ) : (
              <MapPin className="w-4 h-4" style={{ color: accent }} />
            )}
            {event.mode === 'online' ? 'Online Event' : event.venue || 'In-Person Venue'}
          </span>
        </div>
      )}

      <div
        className={cn(
          'flex flex-wrap items-center gap-3 pt-2',
          (isCentered || settings.alignment === 'center') && 'justify-center'
        )}
      >
        <button
          type="button"
          onClick={(e) => {
            if (!editable && onRegisterClick) {
              e.stopPropagation();
              onRegisterClick();
            }
          }}
          className={cn('inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm transition cursor-pointer', getButtonClasses(settings.buttonStyle))}
        >
          <span>{content.ctaText || 'Register Free'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        {content.secondaryCtaText && (
          <a
            href="#schedule"
            onClick={(e) => editable && e.preventDefault()}
            className="inline-flex items-center px-5 py-3 rounded-xl text-sm font-medium border border-current/25 hover:bg-black/5 transition"
          >
            {content.secondaryCtaText}
          </a>
        )}
      </div>
    </div>
  );

  if (isCentered || !showImage) {
    return (
      <div className="space-y-8">
        {textBlock}
        {showImage && (coverSrc || editable) && (
          <div className="max-w-4xl mx-auto">
            <HeroMediaFrame src={coverSrc} alt={content.headline || 'Event cover'} radiusClass={radiusClass} accentColor={accent} cardSurface={cardSurface} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-8 items-center', isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12')}>
      <div className={cn(!isMobile && 'lg:col-span-7', mediaFirst && !isMobile && 'lg:order-2')}>
        {textBlock}
      </div>
      <div className={cn(!isMobile && 'lg:col-span-5', mediaFirst && !isMobile && 'lg:order-1')}>
        <HeroMediaFrame src={coverSrc} alt={content.headline || 'Event cover'} radiusClass={radiusClass} accentColor={accent} cardSurface={cardSurface} />
      </div>
    </div>
  );
}

export function AboutSectionView({ content, settings, alignClass, fontSizes, headingWeightClass, previewMode }) {
  const isMobile = previewMode === 'mobile';
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className={cn('grid gap-8 items-center', isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2')}>
      <div className={cn('flex flex-col gap-3', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          About
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'About This Event'}
        </h2>
        <p className={cn('opacity-80 leading-relaxed', fontSizes.body)}>{content.body}</p>
      </div>
      <div className={cn('grid gap-3', isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3')}>
        {(content.stats || []).map((stat, idx) => (
          <div key={idx} className={cn('p-4 sm:p-5 text-center', cardSurface, radiusClass)}>
            <p className="text-2xl sm:text-3xl font-semibold" style={{ color: accent }}>
              {stat.value}
            </p>
            <p className="text-xs opacity-75 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HighlightsSectionView({ content, settings, alignClass, fontSizes, headingWeightClass, previewMode }) {
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cols = getGridCols(settings.layout, previewMode, 3);
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className="space-y-6">
      <div className={cn('flex flex-col gap-2', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Highlights
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Event Highlights'}
        </h2>
      </div>
      <div className={cn('grid gap-4', cols)}>
        {(content.items || []).map((item, idx) => (
          <div key={idx} className={cn('p-5', cardSurface, radiusClass)}>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${accent}1F`, color: accent }}
            >
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold">{item.title}</h3>
            <p className="text-sm opacity-75 mt-2 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScheduleSectionView({ content, settings, alignClass, fontSizes, headingWeightClass }) {
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div id="schedule" className="space-y-6">
      <div className={cn('flex flex-col gap-2', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Schedule
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Event Schedule'}
        </h2>
      </div>
      <div className="space-y-3">
        {(content.items || []).map((slot, idx) => (
          <div
            key={idx}
            className={cn(
              'p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3',
              cardSurface,
              radiusClass
            )}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <span
                className="inline-flex px-3 py-1 rounded-lg text-xs font-medium w-fit"
                style={{ backgroundColor: `${accent}1F`, color: accent }}
              >
                {slot.time}
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-semibold">{slot.title}</h3>
                {slot.speaker && <p className="text-xs opacity-75 mt-0.5">Speaker: {slot.speaker}</p>}
              </div>
            </div>
            {slot.track && <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 w-fit">{slot.track}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpeakersSectionView({ content, settings, alignClass, fontSizes, headingWeightClass, previewMode }) {
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cols = getGridCols(settings.layout, previewMode, 3);
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className="space-y-6">
      <div className={cn('flex flex-col gap-2', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Speakers
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Speakers & Guests'}
        </h2>
      </div>
      <div className={cn('grid gap-4', cols)}>
        {(content.items || []).map((speaker, idx) => {
          const avatarSrc = speaker.avatar || settings.imageUrl;
          const initials = (speaker.name || 'SP')
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <div key={idx} className={cn('p-5 flex items-center gap-4', cardSurface, radiusClass)}>
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={speaker.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-current/15 shrink-0 bg-[#458393]"
                />
              ) : (
                <div
                  className="w-14 h-14 rounded-2xl border border-current/15 shrink-0 flex items-center justify-center font-semibold text-base"
                  style={{ backgroundColor: `${accent}1F`, color: accent }}
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-base font-semibold truncate">{speaker.name}</h3>
                <p className="text-xs sm:text-sm opacity-75 mt-0.5">{speaker.role}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SponsorsSectionView({ content, settings, alignClass, fontSizes, headingWeightClass, previewMode }) {
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cols = previewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4';
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className="space-y-6">
      <div className={cn('flex flex-col gap-2', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Partners
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Sponsors & Partners'}
        </h2>
      </div>
      <div className={cn('grid gap-4', cols)}>
        {(content.items || []).map((sponsor, idx) => (
          <div key={idx} className={cn('p-5 text-center', cardSurface, radiusClass)}>
            <p className="font-semibold text-sm sm:text-base">{sponsor.name}</p>
            <p className="text-xs mt-1" style={{ color: accent }}>
              {sponsor.tier}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VenueSectionView({ content, settings, event, alignClass, fontSizes, headingWeightClass, previewMode }) {
  const isMobile = previewMode === 'mobile';
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className={cn('grid gap-6 items-center', isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2')}>
      <div className={cn('flex flex-col gap-3', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Venue
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Venue Details'}
        </h2>
        <p className="text-base font-medium flex items-center gap-2">
          {event?.mode === 'online' ? (
            <Video className="w-5 h-5" style={{ color: accent }} />
          ) : (
            <MapPin className="w-5 h-5" style={{ color: accent }} />
          )}
          <span>{content.venueName || event?.venue || 'Virtual Event Room'}</span>
        </p>
        <p className={cn('opacity-80 leading-relaxed', fontSizes.body)}>{content.instructions}</p>
      </div>
      <div className={cn('p-6 space-y-2', cardSurface, radiusClass)}>
        <p className="text-xs uppercase tracking-wider font-medium" style={{ color: accent }}>
          Access note
        </p>
        <p className="text-sm opacity-90">{content.mapNote || 'Check confirmation pass for entry instructions.'}</p>
      </div>
    </div>
  );
}

export function FaqSectionView({ content, settings, alignClass, fontSizes, headingWeightClass }) {
  const [openIndex, setOpenIndex] = useState(0);
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className={cn('flex flex-col gap-2', alignClass)}>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          FAQ
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Frequently Asked Questions'}
        </h2>
      </div>
      <div className="space-y-3">
        {(content.items || []).map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className={cn('overflow-hidden', cardSurface, radiusClass)}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenIndex(isOpen ? -1 : idx);
                }}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-medium text-sm sm:text-base cursor-pointer"
              >
                <span>{faq.question}</span>
                {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm opacity-80 leading-relaxed border-t border-current/10 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ContactSectionView({ content, settings, event, editable, onRegisterClick, fontSizes, headingWeightClass }) {
  const accent = settings.accentColor || '#34A99D';
  const radiusClass = RADIUS_MAP[settings.cardRadius || 'rounded'];
  const cardSurface = getCardSurfaceClass(settings);

  return (
    <div
      className={cn(
        'p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6',
        cardSurface,
        radiusClass
      )}
    >
      <div className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: accent }}>
          Contact
        </span>
        <h2 className={cn(headingWeightClass, 'tracking-tight', fontSizes.heading)}>
          {content.heading || 'Get In Touch'}
        </h2>
        <div className="flex flex-wrap gap-4 pt-2 text-sm opacity-85">
          <span className="inline-flex items-center gap-2">
            <Building2 className="w-4 h-4" style={{ color: accent }} />
            {content.organizer || event?.organizerName || 'Organizer'}
          </span>
          { (content.email || event?.contactEmail) && (
            <span className="inline-flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: accent }} />
              {content.email || event?.contactEmail}
            </span>
          )}
          { (content.phone || event?.contactPhone) && (
            <span className="inline-flex items-center gap-2">
              <Phone className="w-4 h-4" style={{ color: accent }} />
              {content.phone || event?.contactPhone}
            </span>
          )}
        </div>
      </div>

      {!editable && onRegisterClick && (
        <button
          type="button"
          onClick={onRegisterClick}
          className={cn('px-5 py-3 rounded-xl text-sm shrink-0 cursor-pointer', getButtonClasses(settings.buttonStyle))}
        >
          Register free now
        </button>
      )}
    </div>
  );
}
