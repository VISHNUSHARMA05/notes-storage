import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CloudUpload,
  FolderOpen,
  FolderPlus,
  Loader2,
  NotebookPen,
  Sparkles,
  Upload,
} from 'lucide-react';
import AuthModal from './components/AuthModal';
import Breadcrumbs from './components/Breadcrumbs';
import CreateFolderModal from './components/CreateFolderModal';
import Dustbin3D from './components/Dustbin3D';
import FileCard from './components/FileCard';
import FilePreviewModal from './components/FilePreviewModal';
import Folder3D from './components/Folder3D';
import NoteEditorModal from './components/NoteEditorModal';
import RenameModal from './components/RenameModal';
import RoyalBackdrop3D from './components/RoyalBackdrop3D';
import SidebarTree from './components/SidebarTree';
import Toolbar from './components/Toolbar';
import UndoToast from './components/UndoToast';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import {
  createFolder,
  createWrittenNote,
  deleteFilePermanently,
  deleteFolderPermanently,
  downloadStudyFile,
  fetchWorkspaceData,
  moveFile,
  moveFolder,
  renameFile,
  renameFolder,
  resetDemoStore,
  updateWrittenNote,
  uploadStudyFile,
} from './services/storageService';
import {
  FILE_TYPES,
  getFolderPath,
  getFolderPathLabel,
  getSubtreeFolderIds,
  isDescendantFolder,
  isSupportedUpload,
} from './utils/fileUtils';

function royalCollisionDetection(args) {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    const dustbinHit = pointerCollisions.find((c) => c.id === 'dustbin-3d');
    return dustbinHit ? [dustbinHit] : pointerCollisions;
  }
  return rectIntersection(args);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);

  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [statusError, setStatusError] = useState('');

  // Navigation & Filters
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updated');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Drag & Drop State
  const [activeDragItem, setActiveDragItem] = useState(null);
  const [crumpleEvent, setCrumpleEvent] = useState(null);
  const [isOsFileDragOver, setIsOsFileDragOver] = useState(false);
  const osDragDepthRef = useRef(0);
  const lastDragEndAtRef = useRef(0);

  // Undo Delete Queue
  const [pendingDeletes, setPendingDeletes] = useState([]);
  const deleteTimersRef = useRef(new Map());

  // Modals
  const [createFolderParentId, setCreateFolderParentId] = useState(undefined);
  const [editingNote, setEditingNote] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 7 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 170, tolerance: 8 } })
  );

  // Listen to Supabase Auth state when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setCurrentFolderId(null);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setStatusError('');
    try {
      const data = await fetchWorkspaceData(user);
      setFolders(data.folders);
      setFiles(data.files);
    } catch (err) {
      setStatusError(err?.message || 'Unable to load workspace');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady) {
      loadWorkspace();
    }
  }, [authReady, loadWorkspace]);

  // Clear delete timers cleanly on unmount
  useEffect(() => {
    const timers = deleteTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const isCloudMode = Boolean(isSupabaseConfigured && user);

  // Compute Breadcrumb Path
  const folderPath = useMemo(
    () => getFolderPath(currentFolderId, folders),
    [currentFolderId, folders]
  );

  const currentPathLabel = useMemo(
    () => getFolderPathLabel(currentFolderId, folders),
    [currentFolderId, folders]
  );

  const isSearchActive = searchQuery.trim().length > 0;
  const isFilterActive = activeFilter !== 'all';

  // Compute Visible Folders & Files (Scoped to Current Folder OR Global Search/Type Filter)
  const { visibleFolders, visibleFiles, countsByType } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const scopedFilesForCounts = isSearchActive
      ? files
      : files.filter((f) => (f.folder_id || null) === (currentFolderId || null));

    const counts = {
      all: scopedFilesForCounts.length,
      [FILE_TYPES.PDF]: scopedFilesForCounts.filter((f) => f.file_type === FILE_TYPES.PDF).length,
      [FILE_TYPES.WORD]: scopedFilesForCounts.filter((f) => f.file_type === FILE_TYPES.WORD).length,
      [FILE_TYPES.IMAGE]: scopedFilesForCounts.filter((f) => f.file_type === FILE_TYPES.IMAGE).length,
      [FILE_TYPES.NOTE]: scopedFilesForCounts.filter((f) => f.file_type === FILE_TYPES.NOTE).length,
    };

    let filteredFolders = [];
    if (isSearchActive) {
      if (!isFilterActive) {
        filteredFolders = folders.filter((folder) => folder.name.toLowerCase().includes(q));
      }
    } else if (!isFilterActive) {
      filteredFolders = folders.filter(
        (folder) => (folder.parent_id || null) === (currentFolderId || null)
      );
    }

    let filteredFiles = files.filter((file) => {
      const matchesScope = isSearchActive
        ? true
        : (file.folder_id || null) === (currentFolderId || null);
      if (!matchesScope) return false;
      if (isFilterActive && file.file_type !== activeFilter) return false;
      if (isSearchActive) {
        const nameMatch = file.name.toLowerCase().includes(q);
        const contentMatch =
          file.file_type === FILE_TYPES.NOTE &&
          (file.content || '').toLowerCase().includes(q);
        return nameMatch || contentMatch;
      }
      return true;
    });

    const sortItems = (list, isFolderList = false) => {
      const copy = [...list];
      if (sortBy === 'name') {
        copy.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'size' && !isFolderList) {
        copy.sort((a, b) => (b.size_bytes || 0) - (a.size_bytes || 0));
      } else {
        copy.sort(
          (a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
        );
      }
      return copy;
    };

    return {
      visibleFolders: sortItems(filteredFolders, true),
      visibleFiles: sortItems(filteredFiles, false),
      countsByType: counts,
    };
  }, [folders, files, currentFolderId, searchQuery, activeFilter, sortBy, isSearchActive, isFilterActive]);

  // Folder CRUD
  const handleCreateFolderSubmit = async ({ name, accentColor }) => {
    try {
      const created = await createFolder({
        name,
        parentId: createFolderParentId ?? null,
        accentColor,
        user,
      });
      setFolders((prev) => [...prev, created]);
    } catch (err) {
      setStatusError(err?.message || 'Failed to create folder');
    }
  };

  const handleRenameSubmit = async ({ kind, id, name, accentColor }) => {
    try {
      if (kind === 'folder') {
        const updated = await renameFolder({ id, name, accentColor, user });
        setFolders((prev) => prev.map((f) => (f.id === id ? updated : f)));
      } else {
        const updated = await renameFile({ id, name, user });
        setFiles((prev) => prev.map((f) => (f.id === id ? updated : f)));
      }
    } catch (err) {
      setStatusError(err?.message || 'Failed to rename item');
    }
  };

  // Written Note Save
  const handleSaveNote = async ({ id, name, content }) => {
    try {
      if (id) {
        const updated = await updateWrittenNote({ id, name, content, user });
        setFiles((prev) => prev.map((f) => (f.id === id ? updated : f)));
      } else {
        const created = await createWrittenNote({
          name,
          content,
          folderId: currentFolderId,
          user,
        });
        setFiles((prev) => [created, ...prev]);
      }
    } catch (err) {
      setStatusError(err?.message || 'Failed to save note');
    }
  };

  // Multi-Format File Upload
  const handleUploadFiles = async (incomingFiles) => {
    const validFiles = incomingFiles.filter(isSupportedUpload);
    if (validFiles.length === 0) {
      setStatusError('Please upload images (JPG/PNG/WEBP), PDFs, Word (.doc/.docx), or text/Markdown notes.');
      return;
    }

    setIsUploading(true);
    setStatusError('');
    try {
      const uploadedRecords = [];
      for (const file of validFiles) {
        const record = await uploadStudyFile({
          file,
          folderId: currentFolderId,
          user,
        });
        uploadedRecords.push(record);
      }
      setFiles((prev) => [...uploadedRecords, ...prev]);
    } catch (err) {
      setStatusError(err?.message || 'Failed to upload one or more files');
    } finally {
      setIsUploading(false);
    }
  };

  // Commit permanent delete after 5s Undo window
  const commitPermanentDelete = useCallback(
    async (entry) => {
      deleteTimersRef.current.delete(entry.id);
      setPendingDeletes((prev) => prev.filter((item) => item.id !== entry.id));

      try {
        if (entry.kind === 'folder') {
          await deleteFolderPermanently({
            folderId: entry.rootFolder.id,
            allFolders: entry.snapshotFolders,
            allFiles: entry.snapshotFiles,
            user,
          });
        } else {
          await deleteFilePermanently({ file: entry.file, user });
        }
      } catch (err) {
        setStatusError(err?.message || 'Permanent deletion failed');
      }
    },
    [user]
  );

  // Schedule 5-second Undoable Deletion
  const queueDeleteWithUndo = useCallback(
    (kind, item, fromDustbin = false) => {
      const deleteId = `del-${kind}-${item.id}-${Date.now()}`;

      if (fromDustbin) {
        setCrumpleEvent({
          id: item.id,
          name: item.name,
          type: kind,
          timestamp: Date.now(),
        });
        setTimeout(() => setCrumpleEvent(null), 900);
      }

      let entry;
      if (kind === 'folder') {
        const subtreeIds = getSubtreeFolderIds(item.id, folders);
        const subtreeSet = new Set(subtreeIds);
        const removedFolders = folders.filter((f) => subtreeSet.has(f.id));
        const removedFiles = files.filter((f) => f.folder_id && subtreeSet.has(f.folder_id));

        if (currentFolderId && subtreeSet.has(currentFolderId)) {
          setCurrentFolderId(item.parent_id || null);
        }

        setFolders((prev) => prev.filter((f) => !subtreeSet.has(f.id)));
        setFiles((prev) => prev.filter((f) => !f.folder_id || !subtreeSet.has(f.folder_id)));

        entry = {
          id: deleteId,
          kind: 'folder',
          label: item.name,
          rootFolder: item,
          removedFolders,
          removedFiles,
          snapshotFolders: folders,
          snapshotFiles: files,
        };
      } else {
        setFiles((prev) => prev.filter((f) => f.id !== item.id));
        if (previewFile?.id === item.id) setPreviewFile(null);
        if (editingNote?.id === item.id) setEditingNote(null);

        entry = {
          id: deleteId,
          kind: 'file',
          label: item.name,
          file: item,
        };
      }

      setPendingDeletes((prev) => [entry, ...prev]);

      const timer = setTimeout(() => {
        commitPermanentDelete(entry);
      }, 5000);
      deleteTimersRef.current.set(deleteId, timer);
    },
    [folders, files, currentFolderId, previewFile, editingNote, commitPermanentDelete]
  );

  const handleUndoDelete = (deleteId) => {
    const timer = deleteTimersRef.current.get(deleteId);
    if (timer) {
      clearTimeout(timer);
      deleteTimersRef.current.delete(deleteId);
    }

    const entry = pendingDeletes.find((p) => p.id === deleteId);
    if (!entry) return;

    setPendingDeletes((prev) => prev.filter((p) => p.id !== deleteId));

    if (entry.kind === 'folder') {
      setFolders((prev) => [...prev, ...entry.removedFolders]);
      setFiles((prev) => [...entry.removedFiles, ...prev]);
    } else {
      setFiles((prev) => [entry.file, ...prev]);
    }
  };

  const handleDismissDeleteNow = (deleteId) => {
    const timer = deleteTimersRef.current.get(deleteId);
    if (timer) {
      clearTimeout(timer);
      deleteTimersRef.current.delete(deleteId);
    }
    const entry = pendingDeletes.find((p) => p.id === deleteId);
    if (entry) {
      commitPermanentDelete(entry);
    }
  };

  // Drag-and-Drop Handlers (@dnd-kit)
  const handleDragStart = (event) => {
    const dragData = event.active?.data?.current;
    if (dragData) {
      setActiveDragItem(dragData);
    }
  };

  const handleDragEnd = async (event) => {
    lastDragEndAtRef.current = Date.now();
    const dragData = event.active?.data?.current;
    const dropData = event.over?.data?.current;
    setActiveDragItem(null);

    if (!dragData || !dropData) return;

    // 1. Dropped onto 3D Dustbin -> Crumple Animation + 5s Undoable Delete
    if (dropData.isDustbin) {
      queueDeleteWithUndo(dragData.type, dragData.item, true);
      return;
    }

    // 2. Dropped onto another Folder / Breadcrumb / Sidebar Tree Node -> Move Item
    const targetFolderId = dropData.targetFolderId ?? null;

    if (dragData.type === 'folder') {
      const sourceFolder = dragData.item;
      if (
        sourceFolder.id === targetFolderId ||
        (sourceFolder.parent_id || null) === targetFolderId ||
        isDescendantFolder(targetFolderId, sourceFolder.id, folders)
      ) {
        return;
      }

      setFolders((prev) =>
        prev.map((f) =>
          f.id === sourceFolder.id
            ? { ...f, parent_id: targetFolderId, updated_at: new Date().toISOString() }
            : f
        )
      );

      try {
        await moveFolder({ id: sourceFolder.id, newParentId: targetFolderId, user });
      } catch (err) {
        setStatusError(err?.message || 'Failed to move folder');
        loadWorkspace();
      }
    } else if (dragData.type === 'file') {
      const sourceFile = dragData.item;
      if ((sourceFile.folder_id || null) === targetFolderId) return;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === sourceFile.id
            ? { ...f, folder_id: targetFolderId, updated_at: new Date().toISOString() }
            : f
        )
      );

      try {
        await moveFile({ id: sourceFile.id, newFolderId: targetFolderId, user });
      } catch (err) {
        setStatusError(err?.message || 'Failed to move file');
        loadWorkspace();
      }
    }
  };

  // Native OS File Drag-and-Drop onto Workspace
  const handleOsDragEnter = (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
      osDragDepthRef.current += 1;
      setIsOsFileDragOver(true);
    }
  };

  const handleOsDragLeave = (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
      osDragDepthRef.current = Math.max(0, osDragDepthRef.current - 1);
      if (osDragDepthRef.current === 0) {
        setIsOsFileDragOver(false);
      }
    }
  };

  const handleOsDrop = (e) => {
    if (e.dataTransfer?.files?.length) {
      e.preventDefault();
      osDragDepthRef.current = 0;
      setIsOsFileDragOver(false);
      handleUploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleOpenFile = (file) => {
    if (Date.now() - lastDragEndAtRef.current < 260) return;
    if (file.file_type === FILE_TYPES.NOTE) {
      setEditingNote(file);
    } else {
      setPreviewFile(file);
    }
  };

  const handleOpenFolder = (folderId) => {
    if (Date.now() - lastDragEndAtRef.current < 260) return;
    setCurrentFolderId(folderId);
    setSearchQuery('');
  };

  const handleResetDemo = () => {
    const fresh = resetDemoStore();
    setFolders(fresh.folders);
    setFiles(fresh.files);
    setCurrentFolderId(null);
    setSearchQuery('');
    setActiveFilter('all');
  };

  const transitionKey = isSearchActive
    ? `search-${activeFilter}`
    : `${currentFolderId || 'root'}-${activeFilter}`;

  return (
    <div
      onDragEnter={handleOsDragEnter}
      onDragOver={(e) => {
        if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
      }}
      onDragLeave={handleOsDragLeave}
      onDrop={handleOsDrop}
      className="relative min-h-screen text-slate-100"
    >
      {/* Three.js Animated Royal Wave & Ambient Gold/Sapphire Particles */}
      <RoyalBackdrop3D />

      {/* Native OS File Upload Drop Overlay */}
      <AnimatePresence>
        {isOsFileDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/85 p-6 backdrop-blur-md"
          >
            <div className="flex max-w-md flex-col items-center rounded-3xl border-2 border-dashed border-[#D4AF37] bg-[#0B132B]/90 p-10 text-center shadow-royal-gold">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D4AF37]/20 text-[#F3D37A]">
                <CloudUpload className="h-9 w-9 animate-bounce" />
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                Drop Study Materials Here
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Uploading directly into <span className="text-[#F3D37A]">{currentPathLabel}</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Supports JPG, PNG, WEBP, PDF, Word (.doc/.docx), and Markdown notes
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DndContext
        sensors={sensors}
        collisionDetection={royalCollisionDetection}
        onDragStart={handleDragStart}
        onDragCancel={() => setActiveDragItem(null)}
        onDragEnd={handleDragEnd}
      >
        <Toolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onCreateFolder={() => setCreateFolderParentId(currentFolderId)}
          onCreateNote={() => setEditingNote({ name: '', content: '' })}
          onUploadFiles={handleUploadFiles}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          isCloudMode={isCloudMode}
          user={user}
          onOpenAuth={() => setShowAuthModal(true)}
          countsByType={countsByType}
          isUploading={isUploading}
        />

        {/* Mobile Drawer Sidebar */}
        <SidebarTree
          isMobileDrawer
          isOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          folders={folders}
          files={files}
          currentFolderId={currentFolderId}
          onSelectFolder={(id) => {
            setCurrentFolderId(id);
            setSearchQuery('');
          }}
          onCreateFolder={(parentId) => setCreateFolderParentId(parentId)}
          activeDragItem={activeDragItem}
          isCloudMode={isCloudMode}
          user={user}
          onOpenAuth={() => setShowAuthModal(true)}
          onResetDemo={handleResetDemo}
        />

        {/* Main Workspace Shell */}
        <div className="mx-auto flex max-w-[1600px] gap-6 px-4 pt-5 pb-32 sm:px-6">
          {/* Desktop Collapsible Tree Sidebar */}
          <SidebarTree
            isOpen={isSidebarOpen}
            folders={folders}
            files={files}
            currentFolderId={currentFolderId}
            onSelectFolder={(id) => {
              setCurrentFolderId(id);
              setSearchQuery('');
            }}
            onCreateFolder={(parentId) => setCreateFolderParentId(parentId)}
            activeDragItem={activeDragItem}
            isCloudMode={isCloudMode}
            user={user}
            onOpenAuth={() => setShowAuthModal(true)}
            onResetDemo={handleResetDemo}
          />

          {/* Main Content Area */}
          <main className="min-w-0 flex-1 space-y-5">
            {/* Breadcrumb Navigation */}
            <Breadcrumbs
              currentFolderId={currentFolderId}
              folderPath={folderPath}
              onNavigate={(id) => {
                setCurrentFolderId(id);
                setSearchQuery('');
              }}
              activeDragItem={activeDragItem}
              allFolders={folders}
              isSearchActive={isSearchActive}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
            />

            {/* Status / Error Banner */}
            <AnimatePresence>
              {statusError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-100"
                >
                  <span className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-rose-400" />
                    {statusError}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatusError('')}
                    className="text-xs font-semibold underline"
                  >
                    Dismiss
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Tip / Prompt to Sign In if Supabase Configured but Signed Out */}
            {isSupabaseConfigured && !user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#F3D37A]">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    Supabase credentials detected! Sign in to sync your study vault across devices,
                    or keep testing in Demo Mode.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="rounded-xl bg-[#D4AF37] px-3.5 py-1.5 text-xs font-bold text-[#050814]"
                >
                  Sign In / Sign Up
                </button>
              </div>
            )}

            {/* Loading State or 3D Animated Folder/File Grid */}
            {isLoading ? (
              <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-2xl royal-glass">
                <Loader2 className="h-9 w-9 animate-spin text-[#D4AF37]" />
                <p className="text-sm text-slate-300">Unlocking your Royal Study Vault...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={transitionKey}
                  initial={{ opacity: 0, scale: 0.96, rotateX: 6 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 1.02, rotateX: -4 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="space-y-7 perspective-1200"
                >
                  {/* 3D Floating Folders Section */}
                  {visibleFolders.length > 0 && (
                    <section>
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#F3D37A]">
                          {isSearchActive ? 'Matching Folders' : 'Folders'} ({visibleFolders.length})
                        </h2>
                        <span className="text-xs text-slate-400">
                          Drag onto another folder or the 3D Dustbin
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {visibleFolders.map((folder, index) => {
                          const subFolderCount = folders.filter(
                            (f) => f.parent_id === folder.id
                          ).length;
                          const fileCount = files.filter(
                            (f) => f.folder_id === folder.id
                          ).length;
                          return (
                            <Folder3D
                              key={folder.id}
                              folder={folder}
                              index={index}
                              subFolderCount={subFolderCount}
                              fileCount={fileCount}
                              pathLabel={
                                isSearchActive
                                  ? getFolderPathLabel(folder.parent_id, folders)
                                  : undefined
                              }
                              onOpen={handleOpenFolder}
                              onRename={(targetFolder) =>
                                setRenameTarget({ kind: 'folder', item: targetFolder })
                              }
                              onDelete={(targetFolder) =>
                                queueDeleteWithUndo('folder', targetFolder, false)
                              }
                              activeDragItem={activeDragItem}
                              allFolders={folders}
                            />
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Study Materials / Files Section */}
                  {visibleFiles.length > 0 && (
                    <section>
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-blue-300">
                          {isSearchActive ? 'Matching Study Materials' : 'Files & Notes'} (
                          {visibleFiles.length})
                        </h2>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {visibleFiles.map((file, index) => (
                          <FileCard
                            key={file.id}
                            file={file}
                            index={index}
                            user={user}
                            pathLabel={
                              isSearchActive
                                ? getFolderPathLabel(file.folder_id, folders)
                                : undefined
                            }
                            onJumpToFolder={(folderId) => {
                              setCurrentFolderId(folderId);
                              setSearchQuery('');
                            }}
                            onOpen={handleOpenFile}
                            onDownload={(target) => downloadStudyFile({ file: target, user })}
                            onRename={(targetFile) =>
                              setRenameTarget({ kind: 'file', item: targetFile })
                            }
                            onDelete={(targetFile) =>
                              queueDeleteWithUndo('file', targetFile, false)
                            }
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Empty State */}
                  {visibleFolders.length === 0 && visibleFiles.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#080F26]/55 px-6 py-16 text-center backdrop-blur-md">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F3D37A]">
                        <FolderOpen className="h-8 w-8" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {isSearchActive || isFilterActive
                          ? 'No matching study materials found'
                          : 'This folder is ready for your study notes'}
                      </h3>
                      <p className="mt-1.5 max-w-md text-sm text-slate-400">
                        {isSearchActive || isFilterActive
                          ? 'Try clearing your search query or switching back to the All filter.'
                          : 'Create a nested subfolder, write a Markdown lecture note, or drop PDFs, images, and Word docs right here.'}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                        {isSearchActive || isFilterActive ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setActiveFilter('all');
                            }}
                            className="rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#050814]"
                          >
                            Reset Filters
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setCreateFolderParentId(currentFolderId)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-[#D4AF37]/50"
                            >
                              <FolderPlus className="h-4 w-4 text-[#D4AF37]" />
                              New Subfolder
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNote({ name: '', content: '' })}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/35 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-600/35"
                            >
                              <NotebookPen className="h-4 w-4 text-blue-300" />
                              Write Note
                            </button>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-4 py-2 text-xs font-bold text-[#050814] shadow-royal-gold">
                              <Upload className="h-4 w-4" />
                              Upload Files
                              <input
                                type="file"
                                multiple
                                accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.md,.txt"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.length) {
                                    handleUploadFiles(Array.from(e.target.files));
                                    e.target.value = '';
                                  }
                                }}
                              />
                            </label>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>

        {/* Floating Spring-Physics Drag Overlay */}
        <DragOverlay dropAnimation={{ duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
          {activeDragItem?.type === 'folder' ? (
            <Folder3D
              folder={activeDragItem.item}
              subFolderCount={
                folders.filter((f) => f.parent_id === activeDragItem.item.id).length
              }
              fileCount={files.filter((f) => f.folder_id === activeDragItem.item.id).length}
              allFolders={folders}
              isOverlay
            />
          ) : activeDragItem?.type === 'file' ? (
            <FileCard file={activeDragItem.item} user={user} isOverlay />
          ) : null}
        </DragOverlay>

        {/* Bottom-Right Interactive 3D Metallic/Glass Dustbin */}
        <Dustbin3D isDraggingAny={Boolean(activeDragItem)} crumpleEvent={crumpleEvent} />
      </DndContext>

      {/* Bottom-Left 5-Second Undo Delete Notifications */}
      <UndoToast
        pendingDeletes={pendingDeletes}
        onUndo={handleUndoDelete}
        onDismissNow={handleDismissDeleteNow}
      />

      {/* Modals */}
      <AnimatePresence>
        {createFolderParentId !== undefined && (
          <CreateFolderModal
            parentLabel={getFolderPathLabel(createFolderParentId, folders)}
            onSubmit={handleCreateFolderSubmit}
            onClose={() => setCreateFolderParentId(undefined)}
          />
        )}

        {editingNote && (
          <NoteEditorModal
            note={editingNote}
            folderPathLabel={
              editingNote.id
                ? getFolderPathLabel(editingNote.folder_id, folders)
                : currentPathLabel
            }
            onSave={handleSaveNote}
            onDownload={(noteFile) => downloadStudyFile({ file: noteFile, user })}
            onClose={() => setEditingNote(null)}
          />
        )}

        {previewFile && (
          <FilePreviewModal
            file={previewFile}
            user={user}
            onDownload={(target) => downloadStudyFile({ file: target, user })}
            onClose={() => setPreviewFile(null)}
          />
        )}

        {renameTarget && (
          <RenameModal
            target={renameTarget}
            onSubmit={handleRenameSubmit}
            onClose={() => setRenameTarget(null)}
          />
        )}

        {showAuthModal && (
          <AuthModal
            user={user}
            onAuthSuccess={loadWorkspace}
            onClose={() => setShowAuthModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
