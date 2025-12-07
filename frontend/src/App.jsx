import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header.jsx';
import UploadForm from './components/UploadForm.jsx';
import TranscriptionPreview from './components/TranscriptionPreview.jsx';
import TranscriptionList from './components/TranscriptionList.jsx';

function App() {
  const [transcriptions, setTranscriptions] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const fetchTranscriptions = async () => {
    try {
      const { data } = await axios.get('/api/transcriptions');
      setTranscriptions(data);
      if (!active && data.length > 0) setActive(data[0]);
    } catch {
      setError('Failed to load previous transcriptions.');
    }
  };

  useEffect(() => {
    fetchTranscriptions();
  }, []);

  const handleNewTranscription = (doc) => {
    setTranscriptions((prev) => [doc, ...prev]);
    setActive(doc);
  };

  const handleTranscribe = async (file) => {
    setError('');
    setStatusMessage('');

    if (!file) {
      setError('Please select or record an audio file first.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('audio', file);
      setStatusMessage('Uploading & transcribing…');

      const { data } = await axios.post('/api/transcriptions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      handleNewTranscription(data);
      setStatusMessage('Transcription complete.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Transcription failed.';
      setError(msg);
    } finally {
      setLoading(false);
      setTimeout(() => setStatusMessage(''), 2500);
    }
  };

  return (
    <div className="min-h-screen flex flex-col app-bg">
      <Header />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)]"
          >
            <UploadForm onTranscribe={handleTranscribe} loading={loading} />

            <TranscriptionPreview
              transcription={active}
              loading={loading}
              statusMessage={statusMessage}
            />
          </motion.section>

          <AnimatePresence>
            {transcriptions.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.3 }}
              >
                <TranscriptionList
                  items={transcriptions}
                  activeId={active?._id}
                  onSelect={setActive}
                />
              </motion.section>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-100 backdrop-blur"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="border-t border-slate-800/70 bg-slate-950/70 text-xs text-slate-400 py-3 text-center">
        EchoText · MERN Speech-to-Text · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export default App;
