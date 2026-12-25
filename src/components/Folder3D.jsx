import { useCallback, useRef, useState } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Folder, FolderOpen, Pencil, Trash2 } from 'lucide-react';
import { FOLDER_ACCENTS, formatRelativeDate, isDescendantFolder } from '../utils/fileUtils';

export default function Folder3D({
  folder,
  index = 0,
  subFolderCount = 0,
  fileCount = 0,
  pathLabel,
  onOpen,
  onRename,
  onDelete,
  activeDragItem,
  allFolders,
  isOverlay = false,
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const isInvalidSelfDrop =
    activeDragItem?.type === 'folder' &&
    (folder.id === activeDragItem.id ||
      isDescendantFolder(folder.id, activeDragItem.id, allFolders));

  const isSameParent =
    activeDragItem &&
    ((activeDragItem.type === 'folder' && activeDragItem.item.parent_id === folder.id) ||
      (activeDragItem.type === 'file' && activeDragItem.item.folder_id === folder.id));

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `folder-${folder.id}`,
    disabled: isOverlay,
    data: {
      type: 'folder',
      id: folder.id,
      item: folder,
    },
  });

  const { isOver, setNodeRef: setDropRef } = useDroppable({
    id: `drop-folder-${folder.id}`,
    disabled: isOverlay || Boolean(isInvalidSelfDrop || isSameParent),
    data: {
      accepts: ['folder', 'file'],
      targetFolderId: folder.id,
    },
  });

  const mergedRef = useCallback(
    (node) => {
      cardRef.current = node;
      if (!isOverlay) {
        setDragRef(node);
        setDropRef(node);
      }
    },
    [isOverlay, setDragRef, setDropRef]
  );

  const handlePointerMove = (e) => {
    if (isDragging || isOverlay || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 18;
    const rotateX = (0.5 - py) * 16;
    setTilt({
      rotateX,
      rotateY,
      glareX: Math.round(px * 100),
      glareY: Math.round(py * 100),
    });
  };

  const resetTilt = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const accent = FOLDER_ACCENTS[folder.accent_color] || FOLDER_ACCENTS.gold;
  const canAcceptDrop = Boolean(activeDragItem && !isInvalidSelfDrop && !isSameParent);
  const isDropActive = isOver && canAcceptDrop;
  const levitationDelay = (index % 6) * 0.45;

  return (
    <motion.div
      ref={mergedRef}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      initial={isOverlay ? false : { opacity: 0, y: 22, rotateX: -12, scale: 0.94 }}
      animate={{
        opacity: isDragging ? 0.32 : 1,
        y: isHovered || isDragging || isOverlay ? 0 : [0, -6, 0],
        rotateX: isOverlay ? 4 : tilt.rotateX,
        rotateY: isOverlay ? -3 : tilt.rotateY,
        scale: isDropActive ? 1.05 : isOverlay ? 1.06 : isHovered ? 1.025 : 1,
      }}
      exit={{ opacity: 0, scale: 0.86, rotateX: 16 }}
      transition={{
        opacity: { duration: 0.2 },
        scale: { type: 'spring', stiffness: 360, damping: 26 },
        rotateX: { type: 'spring', stiffness: 280, damping: 24 },
        rotateY: { type: 'spring', stiffness: 280, damping: 24 },
        y:
          isHovered || isDragging || isOverlay
            ? { duration: 0.2 }
            : {
                duration: 4.2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: levitationDelay,
              },
      }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onClick={() => {
        if (!isDragging && !isOverlay) onOpen(folder.id);
      }}
      style={{ transformStyle: 'preserve-3d', perspective: 950 }}
      className={`group relative cursor-pointer select-none rounded-2xl touch-none ${
        isOverlay ? 'w-60 cursor-grabbing' : ''
      }`}
    >
      {/* Dynamic Royal Gold Rim Glow */}
      <div
        className="pointer-events-none absolute -inset-0.5 rounded-[18px] transition-opacity duration-300"
        style={{
          opacity: isDropActive ? 1 : isHovered ? 0.88 : 0.16,
          background: isDropActive
            ? 'linear-gradient(135deg, #F3D37A, #D4AF37, #60A5FA)'
            : `linear-gradient(135deg, ${accent.border}, rgba(212, 175, 55, 0.45), rgba(59, 130, 246, 0.35))`,
          filter: isDropActive ? 'blur(10px)' : 'blur(6px)',
        }}
      />

      {/* 3D Folder Stack */}
      <div className="relative preserve-3d pt-3">
        {/* Back Metallic Folder Tab */}
        <div
          className={`absolute left-3 top-0 h-5 w-24 rounded-t-xl bg-gradient-to-r ${accent.tab} shadow-md`}
          style={{ transform: 'translateZ(2px)' }}
        >
          <div className="h-full w-full rounded-t-xl bg-gradient-to-b from-white/30 to-transparent" />
        </div>

        {/* Back Folder Plate */}
        <div
          className="relative rounded-2xl border border-white/15 bg-[#0A1128] p-1 shadow-2xl"
          style={{ transform: 'translateZ(0px)' }}
        >
          {/* Protruding Inner Study Sheets (Parallax 3D Depth) */}
          <div
            className="pointer-events-none absolute inset-x-4 -top-1.5 h-6 rounded-t-lg border border-blue-200/20 bg-gradient-to-b from-slate-200/20 to-slate-400/5 transition-transform duration-300"
            style={{
              transform: isDropActive
                ? 'translateZ(10px) translateY(-6px) rotate(-2deg)'
                : isHovered
                  ? 'translateZ(10px) translateY(-3px) rotate(-1deg)'
                  : 'translateZ(6px)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-6 -top-2.5 h-6 rounded-t-lg border border-[#F3D37A]/25 bg-gradient-to-b from-[#F3D37A]/20 to-transparent transition-transform duration-300"
            style={{
              transform: isDropActive
                ? 'translateZ(16px) translateY(-8px) rotate(2deg)'
                : isHovered
                  ? 'translateZ(14px) translateY(-4px) rotate(1.2deg)'
                  : 'translateZ(10px)',
            }}
          />

          {/* Front Frosted Glass Cover */}
          <div
            className="relative overflow-hidden rounded-[14px] border border-white/15 px-4 pb-4 pt-4 transition-all duration-300"
            style={{
              transform: isDropActive
                ? 'translateZ(26px) rotateX(-12deg)'
                : 'translateZ(20px)',
              background:
                'linear-gradient(155deg, rgba(20, 32, 72, 0.86) 0%, rgba(8, 13, 32, 0.94) 100%)',
              backdropFilter: 'blur(18px)',
              boxShadow: isDropActive
                ? '0 0 30px rgba(212, 175, 55, 0.5), inset 0 1px 0 rgba(255,255,255,0.28)'
                : isHovered
                  ? '0 18px 34px -10px rgba(0,0,0,0.85), 0 0 24px rgba(212, 175, 55, 0.25), inset 0 1px 0 rgba(255,255,255,0.24)'
                  : '0 14px 28px -12px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.14)',
            }}
          >
            {/* Dynamic Cursor-Tracking Specular Lighting Sheen */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: isHovered ? 0.9 : 0.25,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(243, 211, 122, 0.22) 0%, rgba(59, 130, 246, 0.08) 40%, transparent 72%)`,
              }}
            />

            {/* Header Row: 3D Icon + Hover Actions */}
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border shadow-inner transition-transform duration-300 group-hover:scale-110"
                style={{
                  borderColor: accent.border,
                  background: `radial-gradient(circle at 30% 30%, ${accent.glow}, rgba(8, 15, 38, 0.9))`,
                  boxShadow: `0 6px 16px -4px ${accent.glow}`,
                }}
              >
                {isHovered || isDropActive ? (
                  <FolderOpen className="h-5 w-5" style={{ color: accent.dot }} />
                ) : (
                  <Folder className="h-5 w-5" style={{ color: accent.dot }} />
                )}
              </div>

              {!isOverlay && (
                <div
                  className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onRename(folder)}
                    title="Rename folder"
                    className="rounded-lg bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-[#F3D37A]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(folder)}
                    title="Delete folder"
                    className="rounded-lg bg-white/5 p-1.5 text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Folder Title & Path */}
            <div className="relative z-10 mt-3.5">
              <h3 className="truncate font-display text-base font-semibold tracking-tight text-white group-hover:text-[#F3D37A]">
                {folder.name}
              </h3>
              {pathLabel ? (
                <p className="mt-0.5 truncate text-[11px] text-blue-300/80">{pathLabel}</p>
              ) : (
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Updated {formatRelativeDate(folder.updated_at)}
                </p>
              )}
            </div>

            {/* Footer Metadata Badges */}
            <div className="relative z-10 mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className={`rounded-md border px-2 py-0.5 font-medium ${accent.badge}`}>
                  {subFolderCount} {subFolderCount === 1 ? 'folder' : 'folders'}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-medium text-slate-300">
                  {fileCount} {fileCount === 1 ? 'file' : 'files'}
                </span>
              </div>
              {isDropActive && (
                <span className="animate-pulse font-semibold text-[#F3D37A]">Drop inside</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
