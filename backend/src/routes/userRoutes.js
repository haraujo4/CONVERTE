import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getAllUsers, createUser, updateUser, toggleUserStatus, uploadAvatar } from '../infrastructure/http/controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure Multer for Avatar Uploads
// Configure Multer for Avatar Uploads

// Configure Multer for Avatar Uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    // Accept images only
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
        return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
});

router.route('/')
    .get(protect, getAllUsers)
    .post(protect, createUser); // Admin only check inside controller or add middleware

router.route('/:id')
    .put(protect, updateUser);

router.patch('/:id/toggle', protect, toggleUserStatus);

router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);

export default router;
