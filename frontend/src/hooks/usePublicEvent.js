import { useEffect, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { eventService } from '../services/eventService';

export function usePublicEvent(slug) {
  const { events } = useAppData();
  const cached = events.find((e) => e.slug === slug) || null;
  const [event, setEvent] = useState(cached);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) {
      setEvent(cached);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    eventService
      .getPublicEventBySlug(slug)
      .then((data) => {
        if (active) setEvent(data);
      })
      .catch(() => {
        if (active) setEvent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, cached]);

  return { event, loading };
}
