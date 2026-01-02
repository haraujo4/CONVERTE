import express from 'express';
import { createInteraction, getInteractions } from '../infrastructure/http/controllers/interactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, createInteraction);
router.route('/:leadId').get(protect, getInteractions);

export default router;
