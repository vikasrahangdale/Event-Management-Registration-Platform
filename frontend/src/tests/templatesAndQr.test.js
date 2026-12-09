import { describe, expect, it } from 'vitest';
import { LANDING_TEMPLATES, createDefaultFormFields, createDefaultTickets } from '../data/eventTemplates';
import { buildMonthlyTrend, getTicketTotals, slugify } from '../utils/helpers';
import {
  buildTicketPassSvg,
  buildTicketQrPayload,
  generateQrDataUrl,
  generateQrSvgParts,
} from '../utils/qrTicket';
import { getTicketAvailability } from '../components/events/RegistrationFormPanel';

describe('Landing Templates & Event Helpers', () => {
  it('provides at least 4 structured starter templates populated with event details', () => {
    expect(LANDING_TEMPLATES.length).toBeGreaterThanOrEqual(4);
    const sampleEvent = {
      name: 'Cloud Summit 2026',
      description: 'Annual architecture meetup.',
      category: 'Technology & AI',
      venue: 'Civic Hall',
      contactEmail: 'hello@cloud.dev',
    };

    for (const tpl of LANDING_TEMPLATES) {
      const sections = tpl.build(sampleEvent);
      expect(Array.isArray(sections)).toBe(true);
      expect(sections.length).toBeGreaterThanOrEqual(4);
      expect(sections[0].type).toBe('hero');
      expect(sections[0].content.headline).toBe('Cloud Summit 2026');
    }
  });

  it('calculates ticket capacity totals and monthly chart trends accurately', () => {
    const tickets = createDefaultTickets('evt-test');
    tickets[0].registered = 40;
    tickets[1].registered = 50;

    const totals = getTicketTotals(tickets);
    expect(totals).toEqual({
      totalCapacity: 175,
      registeredSeats: 90,
      remainingSeats: 85,
      percentage: 51,
    });

    const trend = buildMonthlyTrend({
      events: [{ createdAt: '2026-05-10T10:00:00Z' }],
      registrations: [{ registeredAt: '2026-05-11T10:00:00Z' }, { registeredAt: '2026-06-01T10:00:00Z' }],
    });
    expect(trend).toHaveLength(2);
    expect(trend[0].events).toBe(1);
    expect(trend[0].registrations).toBe(1);
    expect(trend[1].registrations).toBe(1);
  });

  it('creates clean URL slugs and default registration fields', () => {
    expect(slugify('AI & Product Summit 2026!')).toBe('ai-product-summit-2026');
    expect(createDefaultFormFields().length).toBe(8);
  });
});

describe('QR Ticket Generation', () => {
  const sampleRegistration = {
    registrationId: 'EP-2026-482910',
    ticketCategory: 'VIP',
    name: 'Aarav Mehta',
  };
  const sampleEvent = {
    name: 'Design Systems Live',
    date: '2026-11-12',
    startTime: '10:00',
    mode: 'offline',
    venue: 'Auditorium 2',
  };

  it('builds a verifiable QR payload URL and PNG data URL', async () => {
    const payload = buildTicketQrPayload(sampleRegistration, 'https://eventpulse.test');
    expect(payload).toBe('https://eventpulse.test/registration/success/EP-2026-482910');

    const dataUrl = await generateQrDataUrl(payload);
    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true);
  });

  it('embeds a vector QR code inside the downloadable SVG ticket pass', async () => {
    const payload = buildTicketQrPayload(sampleRegistration, 'https://eventpulse.test');
    const qrSvgParts = await generateQrSvgParts(payload);
    expect(qrSvgParts.viewBox).toMatch(/^0 0 \d+ \d+$/);
    expect(qrSvgParts.inner).toContain('<path');

    const passSvg = buildTicketPassSvg({
      registration: sampleRegistration,
      event: sampleEvent,
      qrSvgParts,
    });
    expect(passSvg).toContain('EP-2026-482910');
    expect(passSvg).toContain('Aarav Mehta');
    expect(passSvg).toContain('VIP');
    expect(passSvg).toContain('<path');
  });

  it('automatically closes tickets when endDate passes or event maxRegistrations is reached', () => {
    const expired = getTicketAvailability(
      { id: 't1', name: 'General', quantity: 50, registered: 5, endDate: '2026-01-01' },
      { maxRegistrations: 0, tickets: [] },
      '2026-12-09'
    );
    expect(expired.unavailable).toBe(true);
    expect(expired.expired).toBe(true);

    const capped = getTicketAvailability(
      { id: 't1', name: 'General', quantity: 50, registered: 10 },
      { maxRegistrations: 10, tickets: [{ id: 't1', quantity: 50, registered: 10 }] },
      '2026-12-09'
    );
    expect(capped.unavailable).toBe(true);
    expect(capped.eventMaxReached).toBe(true);
  });
});
