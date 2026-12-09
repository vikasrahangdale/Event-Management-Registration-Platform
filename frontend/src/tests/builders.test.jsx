import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SectionOutlinePanel from '../components/landing-builder/SectionOutlinePanel';
import FormBuilderWorkspace from '../components/form-builder/FormBuilderWorkspace';
import EventCard from '../components/events/EventCard';

describe('Drag-and-Drop Builders & File Upload Field', () => {
  it('reorders landing sections via drag-and-drop in SectionOutlinePanel', () => {
    const onReorder = vi.fn();
    const sections = [
      { id: 's1', type: 'hero', label: 'Hero Banner', visible: true },
      { id: 's2', type: 'about', label: 'About the Event', visible: true },
      { id: 's3', type: 'venue', label: 'Venue Details', visible: true },
    ];

    render(
      <SectionOutlinePanel
        sections={sections}
        selectedId="s1"
        onSelect={vi.fn()}
        onMove={vi.fn()}
        onReorder={onReorder}
        onToggleVisible={vi.fn()}
        onDuplicate={vi.fn()}
        onRemove={vi.fn()}
        onOpenAddModal={vi.fn()}
      />
    );

    const heroRow = screen.getByText('Hero Banner').closest('[draggable="true"]');
    const venueRow = screen.getByText('Venue Details').closest('[draggable="true"]');

    const dataTransfer = {
      data: {},
      setData(k, v) {
        this.data[k] = v;
      },
      getData(k) {
        return this.data[k] || '';
      },
      effectAllowed: '',
      dropEffect: '',
    };

    fireEvent.dragStart(heroRow, { dataTransfer });
    fireEvent.dragOver(venueRow, { dataTransfer });
    fireEvent.drop(venueRow, { dataTransfer });

    expect(onReorder).toHaveBeenCalledWith(0, 2);
  });

  it('supports adding a File Upload field and drag-reordering in FormBuilderWorkspace', () => {
    const handleChange = vi.fn();
    const initialFields = [
      { id: 'f1', type: 'text', label: 'Full Name', placeholder: 'Name', required: true, options: [] },
      { id: 'f2', type: 'email', label: 'Email', placeholder: 'Email', required: true, options: [] },
    ];

    render(<FormBuilderWorkspace fields={initialFields} onChange={handleChange} />);

    fireEvent.click(screen.getByRole('button', { name: /File Upload/i }));
    expect(handleChange).toHaveBeenCalledTimes(1);
    const updatedFields = handleChange.mock.calls[0][0];
    expect(updatedFields).toHaveLength(3);
    expect(updatedFields[2].type).toBe('file');
    expect(updatedFields[2].accept).toBe('image/*,.pdf');

    // Drag-and-drop reorder from first field to second field inside Form structure
    const structureList = screen.getByText('Form structure').closest('div').parentElement;
    const structureRows = structureList.querySelectorAll('[draggable="true"]');
    const firstRow = structureRows[0];
    const secondRow = structureRows[1];
    const dataTransfer = {
      data: {},
      types: [],
      setData(k, v) {
        this.data[k] = v;
      },
      getData(k) {
        return this.data[k] || '';
      },
      effectAllowed: '',
    };

    fireEvent.dragStart(firstRow, { dataTransfer });
    fireEvent.dragOver(secondRow, { dataTransfer });
    fireEvent.drop(secondRow, { dataTransfer });

    expect(handleChange).toHaveBeenCalledTimes(2);
    expect(handleChange.mock.calls[1][0].map((f) => f.id)).toEqual(['f2', 'f1']);
  });

  it('renders EventCard in public mode with registration link and capacity progress', () => {
    const event = {
      id: 'evt-1',
      slug: 'tech-meetup',
      name: 'Tech Meetup',
      description: 'Community builders evening.',
      category: 'Technology & AI',
      date: '2026-12-20',
      startTime: '18:00',
      mode: 'offline',
      venue: 'Main Hall',
      status: 'published',
      banner: 'data:image/svg+xml;utf8,<svg></svg>',
      tickets: [{ id: 't1', name: 'General', quantity: 100, registered: 25 }],
    };

    render(
      <MemoryRouter>
        <EventCard event={event} publicMode />
      </MemoryRouter>
    );

    expect(screen.getByText('Tech Meetup')).toBeInTheDocument();
    expect(screen.getByText('25 / 100 registered')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Register free/i })).toHaveAttribute(
      'href',
      '/event/tech-meetup/register'
    );
  });
});
