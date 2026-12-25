import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getFilePreviewUrl } from '../services/storageService';
import { FILE_TYPES, formatFileSize, formatRelativeDate } from '../utils/fileUtils';

export default function FilePreviewModal({ file, user, onDownload, onClose }) {
  const [previewUrl, setPreviewUrl] = useState(file?.preview_url || null);
  const [docxHtml, setDocxHtml] = useState(file?.content || null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    if (!file) return undefined;

    const loadPreview = async () => {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const url = file.preview_url || (await getFilePreviewUrl({ file, user }));
        if (!active) return;
        setPreviewUrl(url);

        if (
          file.file_type === FILE_TYPES.WORD &&
          !file.content &&
          url &&
          /\.docx$/i.test(file.name)
        ) {
          const res = await fetch(url);
          const buffer = await res.arrayBuffer();
          const mammoth = await import('mammoth');
          const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
          if (active && result.value) {
            setDocxHtml(result.value);
          }
        }
      } catch (err) {
        if (active) setErrorMsg(err?.message || 'Failed to load file preview');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadPreview();
    return () => {
      active = false;
    };
  }, [file, user]);

  if (!file) return null;

  const isImage = file.file_type === FILE_TYPES.IMAGE;
  const isPdf = file.file_type === FILE_TYPES.PDF;
  const isWord = file.file_type === FILE_TYPES.WORD;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#070C1F]/95 shadow-2xl"
      >
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B132B]/90 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F3D37A]">
              {isImage ? (
                <ImageIcon className="h-5 w-5 text-emerald-400" />
              ) : isPdf ? (
                <FileText className="h-5 w-5 text-rose-400" />
              ) : (
                <FileSpreadsheet className="h-5 w-5 text-blue-400" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-bold text-white sm:text-lg">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400">
                {formatFileSize(file.size_bytes)} &bull; Updated {formatRelativeDate(file.updated_at)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isImage && (
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#050814] p-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="px-1.5 text-xs font-medium text-slate-300">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
                  title="Reset Zoom"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {previewUrl && !previewUrl.startsWith('data:') && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/15"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open Tab</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => onDownload(file)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-3.5 py-2 text-xs font-bold text-[#050814] shadow-royal-gold hover:brightness-110"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[#050814]/90 p-4">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-slate-300">
              <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
              <p className="text-sm">Loading preview...</p>
            </div>
          ) : errorMsg ? (
            <div className="max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
              <p className="text-sm font-medium text-rose-200">{errorMsg}</p>
              <button
                type="button"
                onClick={() => onDownload(file)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#050814]"
              >
                <Download className="h-4 w-4" />
                Download Instead
              </button>
            </div>
          ) : isImage && previewUrl ? (
            <div className="flex h-full w-full items-center justify-center overflow-auto">
              <img
                src={previewUrl}
                alt={file.name}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-h-full max-w-full rounded-xl border border-white/10 object-contain shadow-2xl transition-transform duration-150"
              />
            </div>
          ) : isPdf && previewUrl ? (
            <iframe
              title={file.name}
              src={previewUrl}
              className="h-full w-full rounded-xl border border-white/10 bg-white"
            />
          ) : isWord ? (
            docxHtml ? (
              <div className="h-full w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0A1128] p-8 shadow-xl">
                <div
                  className="royal-prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(docxHtml) }}
                />
              </div>
            ) : (
              <div className="max-w-md rounded-2xl royal-glass p-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/40 bg-blue-500/15 text-blue-300">
                  <FileSpreadsheet className="h-8 w-8" />
                </div>
                <h4 className="font-display text-lg font-bold text-white">{file.name}</h4>
                <p className="mt-2 text-sm text-slate-300">
                  Word document ({formatFileSize(file.size_bytes)}) stored safely in your vault.
                  Download to open in Microsoft Word or Google Docs.
                </p>
                <button
                  type="button"
                  onClick={() => onDownload(file)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#050814] shadow-royal-gold"
                >
                  <Download className="h-4 w-4" />
                  Download Word Document
                </button>
              </div>
            )
          ) : (
            <p className="text-sm text-slate-400">Preview unavailable for this file.</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
