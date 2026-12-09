import { Router } from 'express';
import {
  getAdminOverview,
  resetPlatformData,
  takeDownEvent,
  updateOrganizationStatus,
  updatePlatformSettings,
  updateReportStatus,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.patch('/organizations/:id/status', updateOrganizationStatus);
router.post('/events/:id/takedown', takeDownEvent);
router.patch('/reports/:id', updateReportStatus);
router.patch('/settings', updatePlatformSettings);
router.post('/reset', resetPlatformData);

export default router;
