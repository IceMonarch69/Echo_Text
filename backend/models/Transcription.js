import mongoose from 'mongoose';

const transcriptionSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    transcript: { type: String, required: true },
  },
  { timestamps: true }
);

const Transcription = mongoose.model('Transcription', transcriptionSchema);

export default Transcription;
