import { useEffect, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import {
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  NotebookPen,
  Pencil,
  Trash2,
} from 'lucide-react';
import { getFilePreviewUrl } from '../services/storageService';
import { FILE_TYPES, formatFileSize, formatRelativeDate } from '../utils/fileUtils';

const TYPE_THEME = {
  [FILE_TYPES.PDF]: {
    label: 'PDF',
    icon: FileText,
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    glowClass: 'group-hover:border-rose-400/45',
    accentBg: 'from-rose-500/20 via-rose-900/10 to-transparent',
    iconColor: 'text-rose-400',
  },
  [FILE_TYPES.WORD]: {
    label: 'WORD',
    icon: FileSpreadsheet,
    badgeClass: 'border-blue-400/40 bg-blue-500/15 text-blue-300',
    glowClass: 'group-hover:border-blue-400/50',
    accentBg: 'from-blue-500/20 via-blue-900/10 to-transparent',
    iconColor: 'text-blue-400',
  },
  [FILE_TYPES.IMAGE]: {
    label: 'IMAGE',
    icon: ImageIcon,
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    glowClass: 'group-hover:border-emerald-400/45',
    accentBg: 'from-emerald-500/20 via-emerald-900/10 to-transparent',
    iconColor: 'text-emerald-400',
  },
  [FILE_TYPES.NOTE]: {
    label: 'NOTE',
    icon: NotebookPen,
    badgeClass: 'border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#F3D37A]',
    glowClass: 'group-hover:border-[#D4AF37]/55',
    accentBg: 'from-[#D4AF37]/20 via-amber-900/10 to-transparent',
    iconColor: 'text-[#F3D37A]',
  },
};

function stripMarkdownSnippet(md = '') {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`_\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function FileCard({
  file,
  index = 0,
  user,
  pathLabel,
  onJumpToFolder,
  onOpen,
  onDownload,
  onRename,
  onDelete,
  isOverlay = false,
}) {
  const [thumbUrl, setThumbUrl] = useState(file.preview_url || null);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `file-${file.id}`,
    disabled: isOverlay,
    data: {
      type: 'file',
      id: file.id,
      item: file,
    },
  });

  useEffect(() => {
    let active = true;
    if (file.file_type === FILE_TYPES.IMAGE) {
      if (file.preview_url) {
        setThumbUrl(file.preview_url);
      } else {
        getFilePreviewUrl({ file, user })
          .then((url) => {
            if (active && url) setThumbUrl(url);
          })
          .catch(() => {});
      }
    }
    return () => {
      active = false;
    };
  }, [file, user]);

  const theme = TYPE_THEME[file.file_type] || TYPE_THEME[FILE_TYPES.NOTE];
  const Icon = theme.icon;
  const noteSnippet =
    file.file_type === FILE_TYPES.NOTE ? stripMarkdownSnippet(file.content || '') : '';

  return (
    <motion.div
      ref={isOverlay ? undefined : setNodeRef}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      initial={isOverlay ? false : { opacity: 0, y: 18, scale: 0.96 }}
      animate={{
        opacity: isDragging ? 0.3 : 1,
        y: 0,
        scale: isOverlay ? 1.05 : 1,
        rotate: isOverlay ? -2 : 0,
      }}
      exit={{ opacity: 0, scale: 0.85 }}
      whileHover={isOverlay || isDragging ? undefined : { y: -4, scale: 1.015 }}
      transition={{
        duration: 0.24,
        delay: isOverlay ? 0 : Math.min(index * 0.035, 0.25),
        scale: { type: 'spring', stiffness: 360, damping: 25 },
      }}
      onClick={() => {
        if (!isDragging && !isOverlay) onOpen(file);
      }}
      className={`group relative flex cursor-pointer select-none flex-col overflow-hidden rounded-2xl royal-glass transition-all duration-200 touch-none ${
        theme.glowClass
      } ${isOverlay ? 'w-60 cursor-grabbing shadow-royal-gold' : 'hover:shadow-royal-sapphire'}`}
    >
      {/* Visual Preview Header */}
      <div className={`relative h-32 w-full overflow-hidden border-b border-white/[0.08] bg-gradient-to-br ${theme.accentBg}`}>
        {file.file_type === FILE_TYPES.IMAGE && thumbUrl ? (
          <>
            <img
              src={thumbUrl}
              alt={file.name}
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814]/80 via-transparent to-transparent" />
          </>
        ) : file.file_type === FILE_TYPES.NOTE ? (
          <div className="flex h-full flex-col justify-between p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/10">
                <Icon className={`h-4 w-4 ${theme.iconColor}`} />
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#F3D37A]/80">
                Markdown
              </span>
            </div>
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-300/90">
              {noteSnippet || 'Empty written study note — click to open editor...'}
            </p>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#080F26]/90 shadow-lg transition-transform duration-300 group-hover:scale-110">
              <Icon className={`h-6 w-6 ${theme.iconColor}`} />
            </div>
            <div className="flex w-28 flex-col gap-1 opacity-45">
              <div className="h-1.5 w-full rounded-full bg-white/30" />
              <div className="h-1.5 w-4/5 rounded-full bg-white/20" />
              <div className="h-1.5 w-3/5 rounded-full bg-white/15" />
            </div>
          </div>
        )}

        {/* Top-Left Format Pill */}
        <span
          className={`absolute left-2.5 top-2.5 rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wider backdrop-blur-md ${theme.badgeClass}`}
        >
          {theme.label}
        </span>

        {/* Top-Right Quick Actions */}
        {!isOverlay && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-2 top-2 flex items-center gap-1 rounded-xl border border-white/10 bg-[#050814]/80 p-1 backdrop-blur-md opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
          >
            <button
              type="button"
              onClick={() => onOpen(file)}
              title={file.file_type === FILE_TYPES.NOTE ? 'Edit note' : 'Preview file'}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/15 hover:text-[#F3D37A]"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDownload(file)}
              title="Download"
              className="rounded-lg p-1 text-slate-300 hover:bg-white/15 hover:text-blue-300"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onRename(file)}
              title="Rename"
              className="rounded-lg p-1 text-slate-300 hover:bg-white/15 hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(file)}
              title="Move to Dustbin"
              className="rounded-lg p-1 text-slate-300 hover:bg-rose-500/25 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h4 className="truncate font-display text-sm font-semibold text-white group-hover:text-[#F3D37A]">
            {file.name}
          </h4>
          {pathLabel && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onJumpToFolder?.(file.folder_id || null);
              }}
              className="mt-1 inline-flex max-w-full items-center gap-1 rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[11px] text-blue-300 hover:bg-blue-500/20"
            >
              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{pathLabel}</span>
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
          <span>{formatFileSize(file.size_bytes)}</span>
          <span>{formatRelativeDate(file.updated_at)}</span>
        </div>
      </div>
    </motion.div>
  );
}
