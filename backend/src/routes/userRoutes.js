import express from 'express';
import {
  getAllUsers,
  updateUserRole,
  toggleLockUser,
} from '../controllers/userController.js';
import { verifyToken, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);
router.get('/', getAllUsers);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/lock', toggleLockUser);

export default router;
