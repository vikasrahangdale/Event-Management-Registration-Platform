export function makeBannerSvg(title, subtitle, accent = '#34A99D', highlight = '#E5CB90') {
  const safeTitle = (title || 'Event').replace(/[<>&"']/g, '');
  const safeSub = (subtitle || 'Live Experience').replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520">
    <rect width="1200" height="520" fill="#458393"/>
    <circle cx="980" cy="110" r="240" fill="${accent}" fill-opacity="0.35"/>
    <circle cx="220" cy="430" r="190" fill="${highlight}" fill-opacity="0.18"/>
    <path d="M0 410 Q320 330 620 400 T1200 360 L1200 520 L0 520 Z" fill="#17323A" fill-opacity="0.32"/>
    <rect x="72" y="72" width="14" height="72" rx="7" fill="${highlight}"/>
    <rect x="72" y="388" width="140" height="6" rx="3" fill="${highlight}"/>
    <text x="108" y="102" font-family="DM Sans, Arial, sans-serif" font-size="22" font-weight="700" fill="#FFF3C8" letter-spacing="3">${safeSub.toUpperCase()}</text>
    <text x="108" y="152" font-family="DM Sans, Arial, sans-serif" font-size="48" font-weight="700" fill="#FFFFFF">${safeTitle.slice(0, 34)}</text>
    <g stroke="#FFF3C8" stroke-width="1" opacity="0.3">
      <line x1="72" y1="220" x2="1128" y2="220"/>
      <line x1="72" y1="290" x2="1128" y2="290"/>
    </g>
    <rect x="72" y="246" width="210" height="22" rx="11" fill="#17323A" fill-opacity="0.45" stroke="#E5CB90"/>
    <circle cx="92" cy="257" r="5" fill="${highlight}"/>
    <text x="108" y="262" font-family="DM Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="#FFF3C8">EVENTPULSE FEATURED</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makeLogoSvg(initials, bg = '#458393', fg = '#FFF3C8') {
  const safe = (initials || 'EP').slice(0, 3).toUpperCase().replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <rect width="160" height="160" rx="32" fill="${bg}"/>
    <rect x="10" y="10" width="140" height="140" rx="24" fill="none" stroke="#E5CB90" stroke-opacity="0.7" stroke-width="3"/>
    <text x="80" y="96" text-anchor="middle" font-family="DM Sans, Arial, sans-serif" font-size="54" font-weight="700" fill="${fg}">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makeAvatarSvg(initials, bg = '#458393', accent = '#E5CB90') {
  const safe = (initials || 'SP').slice(0, 2).toUpperCase().replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <rect width="160" height="160" rx="80" fill="${bg}"/>
    <circle cx="80" cy="80" r="74" fill="none" stroke="${accent}" stroke-width="4" stroke-opacity="0.8"/>
    <text x="80" y="94" text-anchor="middle" font-family="DM Sans, Arial, sans-serif" font-size="48" font-weight="700" fill="#FFF3C8">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
