import { motion } from 'framer-motion';

const TranscriptionList = ({ items, activeId, onSelect }) => (
  <motion.div
    className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-5 shadow-xl shadow-black/50 backdrop-blur"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: 0.08 }}
  >
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-base font-semibold">History</h2>
      <p className="text-[11px] text-slate-500">
        {items.length} transcription{items.length !== 1 ? 's' : ''}
      </p>
    </div>

    <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
      {items.map((item) => {
        const isActive = item._id === activeId;
        return (
          <button
            key={item._id}
            type="button"
            onClick={() => onSelect(item)}
            className={`w-full text-left rounded-xl px-3 py-2 text-xs border transition ${
              isActive
                ? 'border-cyan-400/90 bg-cyan-500/10'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium truncate max-w-[260px]">
                {item.originalName}
              </p>
              <span className="text-[10px] text-slate-400">
                {new Date(item.createdAt).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">
              {item.transcript.slice(0, 60)}
              {item.transcript.length > 60 ? '…' : ''}
            </p>
          </button>
        );
      })}

      {items.length === 0 && (
        <p className="text-xs text-slate-500 text-center py-4">
          No history yet. Your previous transcriptions will appear here.
        </p>
      )}
    </div>
  </motion.div>
);

export default TranscriptionList;
