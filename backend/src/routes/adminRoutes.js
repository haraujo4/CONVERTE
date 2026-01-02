import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    getOrigins,
    createOrigin,
    updateOrigin,
    toggleOrigin,
    getTypes,
    createType,
    updateType,
    toggleType
} from '../infrastructure/http/controllers/adminController.js';

const router = express.Router();

// Origins routes
router.get('/origins', protect, getOrigins);
router.post('/origins', protect, createOrigin);
router.put('/origins/:id', protect, updateOrigin);
router.patch('/origins/:id/toggle', protect, toggleOrigin);

// Types routes
router.get('/types', protect, getTypes);
router.post('/types', protect, createType);
router.put('/types/:id', protect, updateType);
router.patch('/types/:id/toggle', protect, toggleType);

export default router;
