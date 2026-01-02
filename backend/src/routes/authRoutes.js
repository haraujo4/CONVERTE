import express from 'express';
import { authUser, registerUser } from '../infrastructure/http/controllers/authController.js';

const router = express.Router();

router.post('/login', authUser);
router.post('/register', registerUser); // Optional public registration

export default router;
