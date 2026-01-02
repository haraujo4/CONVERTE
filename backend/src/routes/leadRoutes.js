import express from 'express';
import { createLead, getLeads, enrollLead } from '../infrastructure/http/controllers/leadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getLeads)
    .post(protect, createLead);

router.post('/:id/enroll', protect, enrollLead);

export default router;
