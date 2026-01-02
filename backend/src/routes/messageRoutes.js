import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect } from '../middleware/authMiddleware.js';
import { getMessages, sendMessage } from '../infrastructure/http/controllers/messageController.js';

const router = express.Router();

// Configure Multer Storage
const storage = multer.memoryStorage();

const upload = multer({ storage: storage });

router.route('/')
    .get(protect, getMessages)
    .post(protect, upload.single('file'), sendMessage);

export default router;
