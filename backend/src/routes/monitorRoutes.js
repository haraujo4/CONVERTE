import express from 'express';
import { getRecentCalls } from '../infrastructure/http/controllers/monitorController.js';

const router = express.Router();

// Public route - no authentication required
router.get('/recent-calls', getRecentCalls);

export default router;
