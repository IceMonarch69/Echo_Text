import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createClient } from '@deepgram/sdk';
import Transcription from '../models/Transcription.js';

dotenv.config();

const deepgram = createClient(process.env.DEEPGRAM_API_KEY || '');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const extractTranscript = (result) => {
  const alt = result?.results?.channels?.[0]?.alternatives?.[0];
  if (!alt) return '';

  if (alt.transcript && alt.transcript.trim().length > 0) {
    return alt.transcript.trim();
  }

  if (alt.paragraphs?.transcript && alt.paragraphs.transcript.trim().length > 0) {
    return alt.paragraphs.transcript.trim();
  }

  if (Array.isArray(alt.paragraphs?.items) && alt.paragraphs.items.length > 0) {
    const combined = alt.paragraphs.items.map((p) => p.transcript || '').join(' ').trim();
    if (combined.length > 0) return combined;
  }

  return '';
};

export const createTranscription = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No audio file provided' });

    const filePath = file.path;

    const primaryOptions = { model: 'nova-3', smart_format: true, punctuate: true };

    let transcript = '';

    try {
      const response = await deepgram.listen.prerecorded.transcribeFile(
        fs.createReadStream(filePath),
        primaryOptions
      );
      transcript = extractTranscript(response.result || {});
    } catch (dgErr) {
      console.error('Deepgram primary model error:', dgErr);
    }

    if (!transcript || !transcript.trim()) {
      console.log('Primary model empty, trying fallback model…');
      try {
        const response = await deepgram.listen.prerecorded.transcribeFile(
          fs.createReadStream(filePath),
          { model: 'base', smart_format: true, punctuate: true }
        );
        transcript = extractTranscript(response.result || {});
      } catch (dgFallbackErr) {
        console.error('Deepgram fallback model error:', dgFallbackErr);
      }
    }

    if (!transcript || !transcript.trim()) {
      transcript =
        '[No clear lyrics or speech could be extracted from this audio. The file may be mostly instrumental or non-vocal.]';
    }

    const doc = await Transcription.create({
      originalName: file.originalname,
      filename: path.basename(filePath),
      mimetype: file.mimetype,
      size: file.size,
      transcript,
    });

    return res.status(201).json(doc);
  } catch (error) {
    console.error('Transcription error:', error);
    return res.status(500).json({ message: 'Server error during transcription', error: error.message });
  }
};

export const getTranscriptions = async (req, res) => {
  try {
    const items = await Transcription.find().sort({ createdAt: -1 }).lean();
    return res.json(items);
  } catch (error) {
    console.error('Get transcriptions error:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const downloadTranscription = async (req, res) => {
  try {
    const { id } = req.params;
    const transcription = await Transcription.findById(id);
    if (!transcription) return res.status(404).json({ message: 'Transcription not found' });

    const fileNameSafe = transcription.originalName.replace(/\.[^/.]+$/, '');
    const txtFilename = `${fileNameSafe || 'transcription'}-${transcription._id}.txt`;

    res.setHeader('Content-Disposition', `attachment; filename="${txtFilename}"`);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');

    return res.send(transcription.transcript);
  } catch (error) {
    console.error('Download error:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
