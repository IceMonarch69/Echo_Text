import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

const UploadForm = ({ onTranscribe, loading }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileMeta, setFileMeta] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const inputRef = useRef(null);

  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [isRecordedFile, setIsRecordedFile] = useState(false);
  const [customName, setCustomName] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setIsRecordedFile(false);
    setCustomName('');

    setSelectedFile(file);
    setFileMeta({
      name: file.name,
      type: file.type || 'Unknown',
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
    });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
      setRecordedBlob(null);
      setIsRecordedFile(false);
      setCustomName('');

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());

        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });

        const baseName = `recording-${new Date().toISOString().replace(/[:.]/g, '-')}`;
        const fileName = `${baseName}.webm`;

        const file = new File([blob], fileName, { type: 'audio/webm' });

        setRecordedBlob(blob);
        setIsRecordedFile(true);
        setCustomName(baseName);

        setSelectedFile(file);
        setFileMeta({
          name: file.name,
          type: file.type,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        });

        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Recording error:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setCustomName(value);

    if (isRecordedFile && recordedBlob) {
      const safeName = value.trim() || 'recording';
      const newFileName = `${safeName}.webm`;

      const newFile = new File([recordedBlob], newFileName, { type: 'audio/webm' });

      setSelectedFile(newFile);
      setFileMeta((prev) =>
        prev
          ? {
              ...prev,
              name: newFileName,
            }
          : prev
      );
    }
  };

  const clearRecording = () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);

    setRecordedUrl(null);
    setRecordedBlob(null);
    setIsRecordedFile(false);
    setCustomName('');
    setSelectedFile(null);
    setFileMeta(null);

    if (inputRef.current) inputRef.current.value = '';
  };

  const handleTranscribeClick = () => onTranscribe(selectedFile);

  const clearSelection = () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setIsRecordedFile(false);
    setCustomName('');
    setSelectedFile(null);
    setFileMeta(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <motion.div
      className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-5 shadow-xl shadow-black/50 backdrop-blur"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <h2 className="text-base font-semibold mb-1">Upload / Record</h2>
      <p className="text-xs text-slate-400 mb-4">
        Upload an audio file or record directly. Rename, listen back, and only
        transcribe when you&apos;re happy with it.
      </p>

      <div className="space-y-4">
        <label
          htmlFor="audio"
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center cursor-pointer hover:border-cyan-400/80 hover:bg-slate-900/60 transition"
        >
          <input
            id="audio"
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={handleFileChange}
            ref={inputRef}
          />
          <span className="text-sm font-medium">
            Click to choose an audio file
          </span>
          <span className="text-[11px] text-slate-400">
            Supports common audio formats (mp3, wav, m4a, webm, etc.)
          </span>
        </label>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition border ${
              isRecording
                ? 'border-red-500/70 bg-red-500/10 text-red-200'
                : 'border-slate-700 bg-slate-900/50 text-slate-100 hover:border-cyan-400/80 hover:bg-slate-900/80'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isRecording ? 'bg-red-400 animate-pulse' : 'bg-emerald-400'
              }`}
            />
            {isRecording ? 'Stop recording' : 'Record audio'}
          </button>

          <button
            type="button"
            onClick={handleTranscribeClick}
            disabled={loading || !selectedFile}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/40 hover:from-cyan-400 hover:to-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Transcribing…' : 'Transcribe'}
          </button>
        </div>

        {fileMeta && (
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-3 text-xs space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="font-medium truncate max-w-[220px]">
                  {fileMeta.name}
                </p>
                <p className="text-[11px] text-slate-400">
                  {fileMeta.type} • {fileMeta.size}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                className="text-[11px] text-slate-400 hover:text-slate-200"
              >
                Clear
              </button>
            </div>

            {isRecordedFile && (
              <div className="space-y-2 mt-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-slate-400">
                    Recording name
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customName}
                      onChange={handleNameChange}
                      placeholder="My recording"
                      className="flex-1 rounded-lg bg-slate-950/70 border border-slate-700 px-2 py-1 text-[11px] text-slate-100 outline-none focus:border-cyan-400/80"
                    />
                    <span className="text-[11px] text-slate-500">.webm</span>
                  </div>
                </div>

                {recordedUrl && (
                  <div className="flex items-center justify-between gap-2">
                    <audio
                      controls
                      src={recordedUrl}
                      className="w-full max-w-xs"
                    />
                    <button
                      type="button"
                      onClick={clearRecording}
                      className="text-[11px] text-red-300 hover:text-red-100 border border-red-500/50 rounded-lg px-2 py-1 bg-red-500/10"
                    >
                      Delete recording
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default UploadForm;
