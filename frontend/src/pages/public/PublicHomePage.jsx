import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import EmptyState from '../../components/common/EmptyState';
import EventCard from '../../components/events/EventCard';
import { useAppData } from '../../context/AppDataContext';
import { EVENT_CATEGORIES } from '../../data/eventTemplates';

export default function PublicHomePage() {
  const { events } = useAppData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const publishedEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events
      .filter((e) => e.status === 'published')
      .filter((e) => (category === 'all' ? true : e.category === category))
      .filter((e) => {
        if (!query) return true;
        return (
          e.name.toLowerCase().includes(query) ||
          e.description.toLowerCase().includes(query) ||
          (e.organizerName || '').toLowerCase().includes(query)
        );
      });
  }, [events, search, category]);

  return (
    <div>
      {/* Clean Editorial Hero */}
      <section className="border-b border-[#E5CB90] dark:border-[#2F5965] bg-[#FFF3C8] dark:bg-[#183037]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-[#122328] text-[#458393] dark:text-[#E5CB90] border border-[#E5CB90] dark:border-[#2F5965]">
              <Calendar className="w-3.5 h-3.5 text-[#34A99D]" />
              Public Events Directory
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15] text-[#17323A] dark:text-[#FFF3C8]">
              Discover upcoming events and register in seconds.
            </h1>

            <p className="text-base text-[#458393] dark:text-[#B9CED3] max-w-xl leading-relaxed">
              Browse live events below to reserve a free seat, or create an organization account to host your own.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/signup" className="btn btn-primary btn-lg">
              Host an event
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="btn btn-lg bg-white dark:bg-[#122328] text-[#458393] dark:text-[#FFF3C8] border border-[#E5CB90] dark:border-[#2F5965] hover:border-[#34A99D]"
            >
              Organizer sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Public Events Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-main">Upcoming public events</h2>
            <p className="text-sm text-muted mt-1.5">
              Explore live event websites and register for free without creating an account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search events or organizers..."
              className="sm:w-64"
            />
            <FilterDropdown
              value={category}
              onChange={setCategory}
              options={[
                { value: 'all', label: 'All Categories' },
                ...EVENT_CATEGORIES.map((c) => ({ value: c, label: c })),
              ]}
              className="sm:w-52"
            />
          </div>
        </div>

        {publishedEvents.length === 0 ? (
          events.filter((e) => e.status === 'published').length === 0 ? (
            <EmptyState
              title="No published events yet"
              description="Register an organization account and publish your first event to showcase it here."
              action={
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Create organization
                </Link>
              }
            />
          ) : (
            <EmptyState
              title="No published events match your filter"
              description="Try clearing your search query or choosing a different category."
              action={
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSearch('');
                    setCategory('all');
                  }}
                >
                  Reset filters
                </button>
              }
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedEvents.map((event) => (
              <EventCard key={event.id} event={event} publicMode />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
