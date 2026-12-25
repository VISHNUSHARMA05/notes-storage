import { useDroppable } from '@dnd-kit/core';
import { ChevronRight, Home } from 'lucide-react';
import { isDescendantFolder } from '../utils/fileUtils';

function BreadcrumbTarget({
  id,
  folderId,
  label,
  isHome = false,
  isCurrent = false,
  onNavigate,
  activeDragItem,
  allFolders,
}) {
  const dropId = `drop-folder-${folderId || 'root'}`;
  const isInvalidSelfDrop =
    activeDragItem?.type === 'folder' &&
    (folderId === activeDragItem.id ||
      isDescendantFolder(folderId, activeDragItem.id, allFolders));
  const isSameParent =
    activeDragItem &&
    ((activeDragItem.type === 'folder' && (activeDragItem.item.parent_id || null) === (folderId || null)) ||
      (activeDragItem.type === 'file' && (activeDragItem.item.folder_id || null) === (folderId || null)));

  const { isOver, setNodeRef } = useDroppable({
    id: dropId,
    disabled: Boolean(isInvalidSelfDrop || isSameParent),
    data: {
      accepts: ['folder', 'file'],
      targetFolderId: folderId || null,
    },
  });

  const canAcceptDrop = Boolean(activeDragItem && !isInvalidSelfDrop && !isSameParent);

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onNavigate(folderId || null)}
      title={canAcceptDrop ? `Drop here to move to ${label}` : `Open ${label}`}
      className={`group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all duration-200 ${
        isOver && canAcceptDrop
          ? 'scale-105 bg-[#D4AF37]/25 text-[#F3D37A] ring-2 ring-[#D4AF37] shadow-royal-gold'
          : canAcceptDrop
            ? 'border border-dashed border-[#D4AF37]/45 bg-[#D4AF37]/10 text-[#F3D37A] hover:bg-[#D4AF37]/20'
            : isCurrent
              ? 'bg-blue-500/15 text-white border border-blue-400/30 shadow-sm'
              : 'text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]'
      }`}
    >
      {isHome && (
        <Home
          className={`h-3.5 w-3.5 ${
            isCurrent || isOver ? 'text-[#F3D37A]' : 'text-blue-400 group-hover:text-[#F3D37A]'
          }`}
        />
      )}
      <span className="max-w-[160px] truncate">{label}</span>
    </button>
  );
}

export default function Breadcrumbs({
  currentFolderId,
  folderPath,
  onNavigate,
  activeDragItem,
  allFolders,
  isSearchActive,
  searchQuery,
  onClearSearch,
}) {
  return (
    <nav
      aria-label="Folder breadcrumbs"
      className="flex flex-wrap items-center gap-1 rounded-xl px-3 py-2 royal-glass-subtle"
    >
      <BreadcrumbTarget
        id="crumb-root"
        folderId={null}
        label="Home"
        isHome
        isCurrent={!currentFolderId && !isSearchActive}
        onNavigate={onNavigate}
        activeDragItem={activeDragItem}
        allFolders={allFolders}
      />

      {folderPath.map((folder, index) => {
        const isLast = index === folderPath.length - 1 && !isSearchActive;
        return (
          <div key={folder.id} className="flex items-center gap-1">
            <ChevronRight className="h-4 w-4 text-slate-500" />
            <BreadcrumbTarget
              id={`crumb-${folder.id}`}
              folderId={folder.id}
              label={folder.name}
              isCurrent={isLast}
              onNavigate={onNavigate}
              activeDragItem={activeDragItem}
              allFolders={allFolders}
            />
          </div>
        );
      })}

      {isSearchActive && (
        <div className="flex items-center gap-1.5">
          <ChevronRight className="h-4 w-4 text-slate-500" />
          <span className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-medium text-[#F3D37A]">
            Search: &ldquo;{searchQuery}&rdquo;
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded px-1 text-[11px] text-slate-200 hover:bg-white/10"
            >
              Clear
            </button>
          </span>
        </div>
      )}
    </nav>
  );
}
