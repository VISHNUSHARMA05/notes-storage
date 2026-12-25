import { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderPlus, X } from 'lucide-react';
import { FOLDER_ACCENTS } from '../utils/fileUtils';

export default function CreateFolderModal({ parentLabel, onSubmit, onClose }) {
  const [name, setName] = useState('');
  const [accentColor, setAccentColor] = useState('gold');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), accentColor });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        className="w-full max-w-md rounded-2xl border border-[#D4AF37]/35 bg-[#080F26]/95 p-6 shadow-royal-gold"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F3D37A]">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">Create 3D Folder</h3>
              <p className="text-xs text-slate-400">Inside: {parentLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Folder Name
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Semester 5, Computer Networks, Unit 3"
              className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Royal Accent Color
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(FOLDER_ACCENTS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAccentColor(key)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    accentColor === key
                      ? 'border-[#F3D37A] bg-white/10 text-white shadow-sm'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cfg.dot }}
                  />
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || isSubmitting}
            className="rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-5 py-2 text-xs font-bold text-[#050814] shadow-royal-gold disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create Folder'}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
