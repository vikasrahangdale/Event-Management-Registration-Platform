import { Router } from 'express';
import {
  getPublicEventBySlug,
  getRegistrationConfirmation,
  listPublicEvents,
  registerForEvent,
  reportEvent,
} from '../controllers/publicController.js';

const router = Router();

router.get('/events', listPublicEvents);
router.get('/events/:slug', getPublicEventBySlug);
router.post('/events/:id/register', registerForEvent);
router.post('/events/:id/report', reportEvent);
router.get('/registrations/:registrationId', getRegistrationConfirmation);

export default router;
