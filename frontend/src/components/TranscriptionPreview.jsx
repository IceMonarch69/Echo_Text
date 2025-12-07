import { motion } from 'framer-motion';

const getPreviewText = (transcript) => {
  if (!transcript) return '';
  const collapsed = transcript.replace(/\s+/g, ' ').trim();
  const words = collapsed.split(' ');
  const slice = words.slice(0, 100).join(' ');
  return words.length > 100 ? slice + '…' : slice;
};

const TranscriptionPreview = ({ transcription, loading, statusMessage }) => {
  const hasData = !!transcription;
  const previewText = hasData ? getPreviewText(transcription.transcript) : '';

  return (
    <motion.div
      className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-5 shadow-xl shadow-black/50 backdrop-blur flex flex-col"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold">Latest transcription</h2>
        {statusMessage && (
          <span className="text-[11px] text-cyan-300">{statusMessage}</span>
        )}
      </div>

      {!hasData && !loading && (
        <div className="flex-1 flex items-center justify-center text-xs text-slate-500 text-center">
          <p>
            No transcription yet. Upload or record an audio file and hit
            &ldquo;Transcribe&rdquo; to see the magic.
          </p>
        </div>
      )}

      {loading && (
        <div className="flex-1 animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-slate-800" />
          <div className="h-2.5 w-full rounded bg-slate-800" />
          <div className="h-2.5 w-5/6 rounded bg-slate-800" />
          <div className="h-2.5 w-2/3 rounded bg-slate-800" />
        </div>
      )}

      {hasData && !loading && (
        <>
          <div className="mb-3 space-y-1">
            <p className="text-xs text-slate-300 truncate">
              {transcription.originalName}
            </p>
            <p className="text-[11px] text-slate-500">
              Created {new Date(transcription.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex-1 rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-3 text-xs text-slate-100 overflow-y-auto max-h-52">
            {previewText}
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            Showing only the first part. Download to get the full transcript for
            the entire audio file.
          </p>

          <div className="mt-4 flex justify-end">
            <a
              href={`/api/transcriptions/${transcription._id}/download`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-100 hover:border-cyan-400/80 hover:bg-slate-900 transition"
            >
              Download full .txt
            </a>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default TranscriptionPreview;
