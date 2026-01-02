import express from 'express';
import { createAppointment, getAppointments, updateAppointment, callAppointment, getAppointmentByCode } from '../infrastructure/http/controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getAppointments)
    .post(protect, createAppointment);

router.route('/:id')
    .put(protect, updateAppointment);

router.route('/:id/call')
    .patch(protect, callAppointment);

router.route('/code/:code')
    .get(protect, getAppointmentByCode);

export default router;
