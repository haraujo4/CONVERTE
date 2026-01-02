import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { protect } from '../middleware/authMiddleware.js';
import { uploadGif, getGifs } from '../infrastructure/http/controllers/gifController.js';

const router = express.Router();

// Configure Multer Storage
// Configure Multer Storage

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/gif', 'image/png', 'image/jpeg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only GIFs, PNGs, JPGS, and WEBP images are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Routes
router.route('/')
    .get(protect, getGifs)
    .post(protect, upload.single('gif'), uploadGif);

export default router;
