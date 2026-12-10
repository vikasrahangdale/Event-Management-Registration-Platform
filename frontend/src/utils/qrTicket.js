import QRCode from 'qrcode';
import { formatDate, formatTime } from './helpers';

export function buildTicketQrPayload(registration, origin = '') {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  return base
    ? `${base}/registration/success/${registration.registrationId}`
    : `EVENTPULSE:${registration.registrationId}:${registration.ticketCategory}`;
}

export async function generateQrDataUrl(text) {
  return QRCode.toDataURL(text, {
    width: 180,
    margin: 1,
    color: {
      dark: '#17323A',
      light: '#FFFFFF',
    },
  });
}

export async function generateQrSvgParts(text) {
  const raw = await QRCode.toString(text, {
    type: 'svg',
    width: 140,
    margin: 1,
    color: {
      dark: '#17323A',
      light: '#FFFFFF',
    },
  });
  const viewBoxMatch = raw.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 33 33';
  const inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return { viewBox, inner };
}

export function buildTicketPassSvg({ registration, event, qrSvgParts }) {
  const safeName = (registration.name || 'Attendee').replace(/[<>&"']/g, '');
  const safeEvent = (event?.name || 'Event').replace(/[<>&"']/g, '');
  const safeVenue = (event?.mode === 'online' ? 'Online Virtual Room' : event?.venue || 'Venue TBD').replace(/[<>&"']/g, '');
  const safeTier = (registration.ticketCategory || 'General').replace(/[<>&"']/g, '');
  const viewBox = qrSvgParts?.viewBox || '0 0 33 33';
  const inner = qrSvgParts?.inner || '';


  
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="420" viewBox="0 0 900 420">
    <rect width="900" height="420" rx="24" fill="#458393"/>
    <rect x="24" y="24" width="852" height="372" rx="18" fill="#FFF3C8" stroke="#E5CB90" stroke-width="2"/>
    <rect x="24" y="24" width="16" height="372" rx="8" fill="#34A99D"/>
    <text x="68" y="80" font-family="DM Sans, Arial, sans-serif" font-size="14" font-weight="700" fill="#458393" letter-spacing="3">EVENTPULSE OFFICIAL PASS • FREE</text>
    <text x="68" y="128" font-family="DM Sans, Arial, sans-serif" font-size="30" font-weight="700" fill="#17323A">${safeEvent.slice(0, 36)}</text>
    <text x="68" y="178" font-family="DM Sans, Arial, sans-serif" font-size="18" fill="#458393">Attendee: <tspan fill="#17323A" font-weight="700">${safeName}</tspan></text>
    <text x="68" y="214" font-family="DM Sans, Arial, sans-serif" font-size="16" fill="#458393">Ticket Tier: <tspan fill="#34A99D" font-weight="700">${safeTier}</tspan></text>
    <text x="68" y="250" font-family="DM Sans, Arial, sans-serif" font-size="16" fill="#458393">Date: <tspan fill="#17323A">${formatDate(event?.date)} • ${formatTime(event?.startTime)}</tspan></text>
    <text x="68" y="286" font-family="DM Sans, Arial, sans-serif" font-size="16" fill="#458393">Venue: <tspan fill="#17323A">${safeVenue.slice(0, 40)}</tspan></text>
    <rect x="68" y="324" width="320" height="44" rx="10" fill="#34A99D"/>
    <text x="86" y="352" font-family="DM Sans, monospace" font-size="18" font-weight="700" fill="#FFFFFF">ID: ${registration.registrationId}</text>
    <rect x="676" y="110" width="164" height="196" rx="14" fill="#FFFFFF" stroke="#E5CB90" stroke-width="2"/>
    <svg x="688" y="122" width="140" height="140" viewBox="${viewBox}">${inner}</svg>
    <text x="758" y="290" text-anchor="middle" font-family="DM Sans, Arial, sans-serif" font-size="11" font-weight="700" fill="#458393">SCAN TO VERIFY</text>
  </svg>`;
}
