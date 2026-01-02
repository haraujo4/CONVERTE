import express from 'express';
import { getLeadsReport } from '../infrastructure/http/controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/leads', protect, getLeadsReport);

export default router;
