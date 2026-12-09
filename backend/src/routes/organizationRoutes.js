import { Router } from 'express';
import { getDashboardData, updateProfile } from '../controllers/organizationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRole('organization'));

router.get('/dashboard', getDashboardData);
router.patch('/profile', updateProfile);

export default router;
