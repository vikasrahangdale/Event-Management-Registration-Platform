import { Router } from 'express';
import {
  forgotPassword,
  loginAdmin,
  loginOrganization,
  resetPassword,
  signupOrganization,
} from '../controllers/authController.js';

const router = Router();

router.post('/login', loginOrganization);
router.post('/signup', signupOrganization);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/admin/login', loginAdmin);

export default router;
