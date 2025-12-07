import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import {
  createTranscription,
  getTranscriptions,
  downloadTranscription,
} from '../controllers/transcriptionController.js';

const router = express.Router();

router.post('/', upload.single('audio'), createTranscription);
router.get('/', getTranscriptions);
router.get('/:id/download', downloadTranscription);

export default router;
