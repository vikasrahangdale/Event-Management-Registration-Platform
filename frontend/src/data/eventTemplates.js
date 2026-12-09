export const EVENT_CATEGORIES = [
  'Technology & AI',
  'Design & Product',
  'Startup & Business',
  'Developer Workshop',
  'Hackathon',
  'Campus & Career',
  'Leadership Summit',
];

export const SECTION_LIBRARY = [
  { type: 'hero', label: 'Hero Banner', description: 'Main headline, subtitle, CTA button, and cover media' },
  { type: 'about', label: 'About the Event', description: 'Overview narrative and key details' },
  { type: 'highlights', label: 'Event Highlights', description: 'Feature cards showcasing key takeaways' },
  { type: 'schedule', label: 'Event Schedule', description: 'Time-slotted agenda and session tracks' },
  { type: 'speakers', label: 'Speakers & Guests', description: 'Featured speakers with photos and roles' },
  { type: 'sponsors', label: 'Sponsors & Partners', description: 'Partner and sponsor showcase' },
  { type: 'venue', label: 'Venue Details', description: 'Location address, directions, or meeting link' },
  { type: 'faqs', label: 'FAQs', description: 'Expandable frequently asked questions' },
  { type: 'contact', label: 'Contact Information', description: 'Organizer email, phone, and support details' },
];

export function createDefaultLandingSections(event = {}) {
  const title = event.name || 'Your Event Title';
  const desc = event.description || 'Share what your event is about and why attendees should join.';
  const venueLabel =
    event.mode === 'online'
      ? 'Online Virtual Room'
      : event.venue || 'Event Venue';

  return [
    {
      id: 'sec-hero',
      type: 'hero',
      label: 'Hero Banner',
      visible: true,
      settings: {
        bgColor: '#458393',
        textColor: '#FFF3C8',
        accentColor: '#E5CB90',
        fontFamily: 'DM Sans',
        fontSize: 'lg',
        buttonStyle: 'primary-teal',
        paddingY: 'spacious',
        alignment: 'left',
        imageUrl: event.banner || '',
      },
      content: {
        badge: event.category || 'Event',
        headline: title,
        subheadline: desc,
        ctaText: 'Register Free',
        secondaryCtaText: 'View Schedule',
      },
    },
    {
      id: 'sec-about',
      type: 'about',
      label: 'About the Event',
      visible: true,
      settings: {
        bgColor: '#FFF3C8',
        textColor: '#17323A',
        accentColor: '#34A99D',
        fontFamily: 'DM Sans',
        fontSize: 'md',
        buttonStyle: 'outline',
        paddingY: 'normal',
        alignment: 'left',
        imageUrl: '',
      },
      content: {
        heading: 'About this event',
        body: desc,
        stats: [
          { label: 'Access', value: 'Open' },
          { label: 'Format', value: event.mode === 'online' ? 'Online' : 'In-Person' },
          { label: 'Ticket', value: 'FREE' },
        ],
      },
    },
    {
      id: 'sec-venue',
      type: 'venue',
      label: 'Venue Details',
      visible: true,
      settings: {
        bgColor: '#FFFFFF',
        textColor: '#17323A',
        accentColor: '#458393',
        fontFamily: 'DM Sans',
        fontSize: 'md',
        buttonStyle: 'primary-teal',
        paddingY: 'normal',
        alignment: 'left',
        imageUrl: '',
      },
      content: {
        heading: 'Location & access',
        venueName: venueLabel,
        instructions: 'Bring your digital registration ID for check-in.',
        mapNote: event.mode === 'online' ? 'Virtual link provided after registration' : '',
      },
    },
    {
      id: 'sec-contact',
      type: 'contact',
      label: 'Contact Information',
      visible: true,
      settings: {
        bgColor: '#FFF3C8',
        textColor: '#17323A',
        accentColor: '#34A99D',
        fontFamily: 'DM Sans',
        fontSize: 'md',
        buttonStyle: 'primary-teal',
        paddingY: 'compact',
        alignment: 'left',
        imageUrl: '',
      },
      content: {
        heading: 'Organizer contact',
        email: event.contactEmail || '',
        phone: event.contactPhone || '',
        organizer: event.organizerName || '',
      },
    },
  ];
}

export function createDefaultFormFields() {
  return [
    { id: 'fld-fullname', type: 'text', label: 'Full Name', placeholder: 'Enter your full name', helpText: '', required: true, options: [] },
    { id: 'fld-email', type: 'email', label: 'Email', placeholder: 'you@domain.com', helpText: '', required: true, options: [] },
    { id: 'fld-phone', type: 'phone', label: 'Phone', placeholder: '+1 (555) 000-0000', helpText: '', required: true, options: [] },
    { id: 'fld-college', type: 'text', label: 'College', placeholder: 'College or University', helpText: '', required: false, options: [] },
    { id: 'fld-course', type: 'text', label: 'Course/Branch', placeholder: 'Course or branch', helpText: '', required: false, options: [] },
    { id: 'fld-year', type: 'dropdown', label: 'Year of Study', placeholder: 'Select year', helpText: '', required: false, options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Not Applicable'] },
    { id: 'fld-company', type: 'text', label: 'Company', placeholder: 'Company name', helpText: '', required: false, options: [] },
    { id: 'fld-designation', type: 'text', label: 'Designation', placeholder: 'Your role or title', helpText: '', required: false, options: [] },
  ];
}

export function createDefaultTickets(eventId = 'evt-new') {
  return [
    { id: `${eventId}-tkt-general`, name: 'General', description: 'General admission pass.', quantity: 100, registered: 0, maxPerRegistration: 2, startDate: '', endDate: '', price: 0 },
    { id: `${eventId}-tkt-student`, name: 'Student Pass', description: 'Free pass for students.', quantity: 50, registered: 0, maxPerRegistration: 1, startDate: '', endDate: '', price: 0 },
    { id: `${eventId}-tkt-vip`, name: 'VIP', description: 'VIP guest pass.', quantity: 25, registered: 0, maxPerRegistration: 1, startDate: '', endDate: '', price: 0 },
  ];
}

export const LANDING_TEMPLATES = [
  {
    id: 'conference',
    name: 'Tech & AI Conference',
    badge: '9 Sections',
    description: 'Full multi-track conference with speakers, agenda, sponsors, highlights, and FAQs.',
    build: (event = {}) => {
      const base = createDefaultLandingSections(event);
      const hero = base[0];
      const about = base[1];
      const venue = base[2];
      const contact = base[3];
      return [
        hero,
        about,
        {
          id: 'sec-highlights',
          type: 'highlights',
          label: 'Event Highlights',
          visible: true,
          settings: { bgColor: '#FFFFFF', textColor: '#17323A', accentColor: '#34A99D', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left', layout: 'grid-3' },
          content: {
            heading: 'Why attend this conference',
            items: [
              { title: 'Industry Keynotes', description: 'Hear practical engineering and product lessons from practitioners.' },
              { title: 'Live Architecture Demos', description: 'Deep-dive technical walkthroughs with real production code.' },
              { title: 'Peer Networking', description: 'Connect with founders, engineers, and community leaders.' },
            ],
          },
        },
        {
          id: 'sec-schedule',
          type: 'schedule',
          label: 'Event Schedule',
          visible: true,
          settings: { bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#458393', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left' },
          content: {
            heading: 'Conference Agenda',
            items: [
              { time: '09:30 AM', title: 'Check-in & Morning Coffee', speaker: 'Organizing Team', track: 'Lobby' },
              { time: '10:15 AM', title: 'Opening Keynote: Shipping Reliable Systems', speaker: 'Ananya Rao', track: 'Main Stage' },
              { time: '01:30 PM', title: 'Hands-On Scaling Workshop', speaker: 'Marcus Chen', track: 'Track B' },
            ],
          },
        },
        {
          id: 'sec-speakers',
          type: 'speakers',
          label: 'Speakers & Guests',
          visible: true,
          settings: { bgColor: '#FFFFFF', textColor: '#17323A', accentColor: '#34A99D', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left', layout: 'grid-3' },
          content: {
            heading: 'Featured Speakers',
            items: [
              { name: 'Ananya Rao', role: 'VP of Engineering, Northstar', avatar: '' },
              { name: 'Marcus Chen', role: 'Principal Architect, CloudGrid', avatar: '' },
              { name: 'Elena Novak', role: 'Product Design Lead, CraftLab', avatar: '' },
            ],
          },
        },
        {
          id: 'sec-sponsors',
          type: 'sponsors',
          label: 'Sponsors & Partners',
          visible: true,
          settings: { bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#458393', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'compact', alignment: 'center' },
          content: {
            heading: 'Supported By',
            items: [
              { name: 'CloudGrid', tier: 'Platinum Partner' },
              { name: 'DevStack', tier: 'Gold Partner' },
              { name: 'CraftLab', tier: 'Design Partner' },
              { name: 'OpenFoundry', tier: 'Community Partner' },
            ],
          },
        },
        venue,
        {
          id: 'sec-faqs',
          type: 'faqs',
          label: 'FAQs',
          visible: true,
          settings: { bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#34A99D', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left' },
          content: {
            heading: 'Frequently Asked Questions',
            items: [
              { question: 'Is admission completely free?', answer: 'Yes. All General, Student, and VIP tiers are free with prior registration.' },
              { question: 'Will I receive a pass?', answer: 'Yes, you get an instant QR pass and unique registration ID right after submitting.' },
            ],
          },
        },
        contact,
      ];
    },
  },
  {
    id: 'workshop',
    name: 'Hands-On Workshop',
    badge: '7 Sections',
    description: 'Focused training layout with learning outcomes, step-by-step schedule, instructor, and FAQs.',
    build: (event = {}) => {
      const base = createDefaultLandingSections(event);
      return [
        {
          ...base[0],
          settings: { ...base[0].settings, bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#34A99D' },
          content: { ...base[0].content, ctaText: 'Reserve Workshop Seat', secondaryCtaText: 'See Curriculum' },
        },
        {
          id: 'sec-highlights',
          type: 'highlights',
          label: 'What You Will Build',
          visible: true,
          settings: { bgColor: '#FFFFFF', textColor: '#17323A', accentColor: '#458393', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left', layout: 'grid-3' },
          content: {
            heading: 'Learning Outcomes',
            items: [
              { title: 'Guided Starter Kit', description: 'Walk away with a working project repository and checklist.' },
              { title: 'Live Q&A Mentoring', description: 'Get unstuck in real time with instructor feedback.' },
              { title: 'Certificate Pass', description: 'Verified attendance using your registration QR code.' },
            ],
          },
        },
        {
          id: 'sec-schedule',
          type: 'schedule',
          label: 'Workshop Curriculum',
          visible: true,
          settings: { bgColor: '#458393', textColor: '#FFF3C8', accentColor: '#E5CB90', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left' },
          content: {
            heading: 'Session Breakdown',
            items: [
              { time: '10:00 AM', title: 'Setup & Core Concepts', speaker: 'Lead Instructor', track: 'Part 1' },
              { time: '11:30 AM', title: 'Building & Testing Live', speaker: 'Lead Instructor', track: 'Part 2' },
              { time: '02:00 PM', title: 'Deployment & Review', speaker: 'Lead Instructor', track: 'Part 3' },
            ],
          },
        },
        base[2],
        base[3],
      ];
    },
  },
  {
    id: 'hackathon',
    name: 'Hackathon & Build Sprint',
    badge: '6 Sections',
    description: 'Built for 24-hour hackathons with prize tracks, sprint timeline, mentors, and sponsors.',
    build: (event = {}) => {
      const base = createDefaultLandingSections(event);
      return [
        {
          ...base[0],
          settings: { ...base[0].settings, bgColor: '#458393', textColor: '#FFF3C8', accentColor: '#E5CB90' },
          content: { ...base[0].content, badge: event.category || 'Hackathon', ctaText: 'Register Team Free', secondaryCtaText: 'Sprint Schedule' },
        },
        {
          id: 'sec-highlights',
          type: 'highlights',
          label: 'Tracks & Perks',
          visible: true,
          settings: { bgColor: '#FFF3C8', textColor: '#17323A', accentColor: '#34A99D', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left', layout: 'grid-3' },
          content: {
            heading: 'Tracks & Prizes',
            items: [
              { title: 'AI & Automation Track', description: 'Build practical workflows solving real campus or civic problems.' },
              { title: 'Open Source Track', description: 'Ship developer tooling, libraries, or community utilities.' },
              { title: 'Mentor Office Hours', description: '1-on-1 guidance from engineers throughout the sprint.' },
            ],
          },
        },
        {
          id: 'sec-schedule',
          type: 'schedule',
          label: 'Hackathon Timeline',
          visible: true,
          settings: { bgColor: '#FFFFFF', textColor: '#17323A', accentColor: '#458393', fontFamily: 'DM Sans', fontSize: 'md', paddingY: 'normal', alignment: 'left' },
          content: {
            heading: '24-Hour Sprint Timeline',
            items: [
              { time: '09:00 AM', title: 'Team Formation & Kickoff', speaker: 'Organizers', track: 'Day 1' },
              { time: '06:00 PM', title: 'Midpoint Mentor Check-in', speaker: 'Mentor Panel', track: 'Day 1' },
              { time: '11:00 AM', title: 'Project Demos & Judging', speaker: 'Jury', track: 'Day 2' },
            ],
          },
        },
        base[2],
        base[3],
      ];
    },
  },
  {
    id: 'minimal',
    name: 'Minimal Executive Meetup',
    badge: '4 Sections',
    description: 'Clean, focused layout with Hero, About, Venue, and Organizer Contact.',
    build: (event = {}) => createDefaultLandingSections(event),
  },
];
