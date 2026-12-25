import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Cloud,
  Folder,
  FolderOpen,
  FolderPlus,
  HardDrive,
  Home,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { FOLDER_ACCENTS, isDescendantFolder } from '../utils/fileUtils';

function TreeNode({
  folder,
  allFolders,
  allFiles,
  currentFolderId,
  onSelectFolder,
  onCreateSubfolder,
  activeDragItem,
  depth = 0,
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const childFolders = allFolders
    .filter((f) => f.parent_id === folder.id)
    .sort((a, b) => a.name.localeCompare(b.name));
  const fileCount = allFiles.filter((f) => f.folder_id === folder.id).length;
  const totalBadge = childFolders.length + fileCount;
  const isSelected = currentFolderId === folder.id;

  const isInvalidSelfDrop =
    activeDragItem?.type === 'folder' &&
    (folder.id === activeDragItem.id ||
      isDescendantFolder(folder.id, activeDragItem.id, allFolders));
  const isSameParent =
    activeDragItem &&
    ((activeDragItem.type === 'folder' && activeDragItem.item.parent_id === folder.id) ||
      (activeDragItem.type === 'file' && activeDragItem.item.folder_id === folder.id));

  const { isOver, setNodeRef } = useDroppable({
    id: `tree-drop-${folder.id}`,
    disabled: Boolean(isInvalidSelfDrop || isSameParent),
    data: {
      accepts: ['folder', 'file'],
      targetFolderId: folder.id,
    },
  });

  const accent = FOLDER_ACCENTS[folder.accent_color] || FOLDER_ACCENTS.gold;
  const canAcceptDrop = Boolean(activeDragItem && !isInvalidSelfDrop && !isSameParent);

  return (
    <div>
      <div
        ref={setNodeRef}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        className={`group flex items-center justify-between gap-1.5 rounded-xl pr-2 py-1.5 text-sm transition-all duration-150 ${
          isOver && canAcceptDrop
            ? 'bg-[#D4AF37]/25 text-[#F3D37A] ring-2 ring-[#D4AF37]'
            : isSelected
              ? 'bg-gradient-to-r from-blue-600/25 via-blue-500/15 to-transparent text-white border border-blue-400/30 shadow-sm'
              : canAcceptDrop
                ? 'border border-dashed border-[#D4AF37]/30 text-slate-200 hover:bg-[#D4AF37]/10'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((prev) => !prev);
            }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white ${
              childFolders.length === 0 ? 'opacity-25' : ''
            }`}
            aria-label={expanded ? 'Collapse folder' : 'Expand folder'}
          >
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                expanded && childFolders.length > 0 ? 'rotate-90 text-[#F3D37A]' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectFolder(folder.id);
              if (childFolders.length > 0) setExpanded(true);
            }}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            {isSelected || (expanded && childFolders.length > 0) ? (
              <FolderOpen className="h-4 w-4 shrink-0" style={{ color: accent.dot }} />
            ) : (
              <Folder className="h-4 w-4 shrink-0" style={{ color: accent.dot }} />
            )}
            <span className="truncate font-medium">{folder.name}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {totalBadge > 0 && (
            <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              {totalBadge}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
              onCreateSubfolder(folder.id);
            }}
            title={`New subfolder inside ${folder.name}`}
            className="hidden h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-[#D4AF37]/20 hover:text-[#F3D37A] group-hover:flex"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && childFolders.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="mt-0.5 space-y-0.5 border-l border-white/[0.07] ml-4 pl-0.5">
              {childFolders.map((child) => (
                <TreeNode
                  key={child.id}
                  folder={child}
                  allFolders={allFolders}
                  allFiles={allFiles}
                  currentFolderId={currentFolderId}
                  onSelectFolder={onSelectFolder}
                  onCreateSubfolder={onCreateSubfolder}
                  activeDragItem={activeDragItem}
                  depth={depth + 1}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SidebarTree({
  folders,
  files,
  currentFolderId,
  onSelectFolder,
  onCreateFolder,
  activeDragItem,
  isOpen,
  isMobileDrawer,
  onCloseMobile,
  isCloudMode,
  user,
  onOpenAuth,
  onResetDemo,
}) {
  const rootFolders = folders
    .filter((f) => !f.parent_id)
    .sort((a, b) => a.name.localeCompare(b.name));

  const { isOver: isRootOver, setNodeRef: setRootRef } = useDroppable({
    id: 'tree-drop-root',
    disabled: Boolean(
      activeDragItem &&
        ((activeDragItem.type === 'folder' && !activeDragItem.item.parent_id) ||
          (activeDragItem.type === 'file' && !activeDragItem.item.folder_id))
    ),
    data: { accepts: ['folder', 'file'], targetFolderId: null },
  });

  const sidebarContent = (
    <aside className="flex h-full w-72 flex-col royal-glass rounded-2xl border border-white/10 p-3.5">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D4AF37]" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F3D37A]">
            Study Hierarchy
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onCreateFolder(null)}
            title="Create root folder"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-[#D4AF37]/20 hover:text-[#F3D37A]"
          >
            <FolderPlus className="h-4 w-4" />
          </button>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <button
        ref={setRootRef}
        type="button"
        onClick={() => {
          onSelectFolder(null);
          if (isMobileDrawer) onCloseMobile();
        }}
        className={`mb-2 flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
          isRootOver
            ? 'bg-[#D4AF37]/25 text-[#F3D37A] ring-2 ring-[#D4AF37]'
            : currentFolderId === null
              ? 'bg-gradient-to-r from-[#D4AF37]/20 via-blue-500/15 to-transparent text-[#F3D37A] border border-[#D4AF37]/35'
              : 'text-slate-200 hover:bg-white/[0.06]'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Home className="h-4 w-4 text-[#D4AF37]" />
          <span>Home Vault</span>
        </span>
        <span className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[11px] text-slate-300">
          {folders.length}
        </span>
      </button>

      <div className="flex-1 space-y-0.5 overflow-y-auto pr-1">
        {rootFolders.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-400">
            No folders yet. Create your first semester or course folder!
          </p>
        ) : (
          rootFolders.map((folder) => (
            <TreeNode
              key={folder.id}
              folder={folder}
              allFolders={folders}
              allFiles={files}
              currentFolderId={currentFolderId}
              onSelectFolder={(id) => {
                onSelectFolder(id);
                if (isMobileDrawer) onCloseMobile();
              }}
              onCreateSubfolder={(parentId) => onCreateFolder(parentId)}
              activeDragItem={activeDragItem}
            />
          ))
        )}
      </div>

      {/* Sync & Storage Footer */}
      <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
        <div className="rounded-xl bg-[#070C1E]/85 p-2.5 border border-white/[0.07]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isCloudMode ? (
                <Cloud className="h-4 w-4 text-emerald-400" />
              ) : (
                <HardDrive className="h-4 w-4 text-[#F3D37A]" />
              )}
              <span className="text-xs font-semibold text-slate-200">
                {isCloudMode ? 'Supabase Cloud Sync' : 'Interactive Demo Mode'}
              </span>
            </div>
            <span
              className={`h-2 w-2 rounded-full ${
                isCloudMode ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]'
              }`}
            />
          </div>
          <p className="mt-1 truncate text-[11px] text-slate-400">
            {isCloudMode
              ? `Synced as ${user?.email}`
              : 'Local preview active. Add .env.local keys for cloud sync.'}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex-1 rounded-lg bg-blue-600/25 px-2.5 py-1.5 text-xs font-medium text-blue-200 border border-blue-400/30 transition hover:bg-blue-600/40"
            >
              {isCloudMode ? 'Account' : 'Cloud Setup / Login'}
            </button>
            {!isCloudMode && (
              <button
                type="button"
                onClick={onResetDemo}
                title="Reset sample study data"
                className="rounded-lg bg-white/5 p-1.5 text-slate-300 border border-white/10 transition hover:bg-white/15 hover:text-[#F3D37A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );

  if (isMobileDrawer) {
    return (
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 h-full p-3"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 288, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="hidden shrink-0 overflow-hidden lg:block"
        >
          <div className="h-[calc(100vh-8.5rem)] sticky top-24">{sidebarContent}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
