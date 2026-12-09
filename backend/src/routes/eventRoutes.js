import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  getOrgEvent,
  listEventParticipants,
  listOrgEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRole('organization'));

router.get('/', listOrgEvents);
router.post('/', createEvent);
router.get('/:id', getOrgEvent);
router.patch('/:id', updateEvent);
router.delete('/:id', deleteEvent);
router.get('/:id/participants', listEventParticipants);

export default router;
