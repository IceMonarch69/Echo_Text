import { motion } from 'framer-motion';

const Header = () => (
  <header className="border-b border-slate-800/70 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
    <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/40 flex items-center justify-center text-xs font-semibold">
          ET
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">EchoText</h1>
          <p className="text-xs text-slate-400">
            Turn speech, songs & recordings into clean, downloadable text.
          </p>
        </div>
      </motion.div>
    </div>
  </header>
);

export default Header;
