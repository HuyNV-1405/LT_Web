import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { verifyToken, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/stats', verifyToken, requireAdmin, getDashboardStats);

export default router;
