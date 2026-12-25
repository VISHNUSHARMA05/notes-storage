import { useRef } from 'react';
import {
  Cloud,
  Crown,
  FilePlus2,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Menu,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import { FILE_TYPES } from '../utils/fileUtils';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All', icon: Layers },
  { id: FILE_TYPES.PDF, label: 'PDF', icon: FileText },
  { id: FILE_TYPES.WORD, label: 'Word', icon: FilePlus2 },
  { id: FILE_TYPES.IMAGE, label: 'Images', icon: ImageIcon },
  { id: FILE_TYPES.NOTE, label: 'Written Notes', icon: NotebookPen },
];

export default function Toolbar({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  onCreateFolder,
  onCreateNote,
  onUploadFiles,
  isSidebarOpen,
  onToggleSidebar,
  onOpenMobileSidebar,
  isCloudMode,
  user,
  onOpenAuth,
  countsByType,
  isUploading,
}) {
  const fileInputRef = useRef(null);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050814]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6">
        {/* Top Row: Brand, Search, Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Sidebar Toggle + Royal Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-[#D4AF37]/50 hover:text-[#F3D37A] lg:hidden"
              aria-label="Open folder tree"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onToggleSidebar}
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-[#D4AF37]/50 hover:text-[#F3D37A] lg:flex"
              title={isSidebarOpen ? 'Collapse tree view' : 'Expand tree view'}
            >
              {isSidebarOpen ? (
                <PanelLeftClose className="h-5 w-5" />
              ) : (
                <PanelLeftOpen className="h-5 w-5" />
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3D37A] via-[#D4AF37] to-[#8C6812] shadow-royal-gold">
                <Crown className="h-5 w-5 text-[#050814]" strokeWidth={2.3} />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#050814] bg-blue-400" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                  Notes <span className="gold-shimmer-text">Storage</span>
                </h1>
                <p className="hidden text-[11px] text-slate-400 sm:block">
                  Modern Royal 3D Study Vault
                </p>
              </div>
            </div>
          </div>

          {/* Center: Instant Global Search */}
          <div className="order-3 w-full md:order-2 md:max-w-md lg:max-w-lg md:flex-1">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#D4AF37]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search across all nested folders, PDFs, notes..."
                className="w-full rounded-xl border border-white/10 bg-[#0B132B]/85 py-2.5 pl-10 pr-9 text-sm text-white placeholder-slate-400 shadow-inner outline-none transition focus:border-[#D4AF37]/65 focus:ring-2 focus:ring-[#D4AF37]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Action Buttons & Account */}
          <div className="order-2 flex items-center gap-2 md:order-3">
            <button
              type="button"
              onClick={onCreateFolder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/15 hover:text-[#F3D37A] sm:text-sm"
            >
              <FolderPlus className="h-4 w-4 text-[#D4AF37]" />
              <span className="hidden sm:inline">New Folder</span>
            </button>

            <button
              type="button"
              onClick={onCreateNote}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/35 bg-blue-600/20 px-3 py-2 text-xs font-semibold text-blue-100 transition hover:bg-blue-600/35 hover:shadow-royal-sapphire sm:text-sm"
            >
              <NotebookPen className="h-4 w-4 text-blue-300" />
              <span className="hidden sm:inline">Write Note</span>
            </button>

            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3D37A] via-[#D4AF37] to-[#B78B20] px-3.5 py-2 text-xs font-bold text-[#050814] shadow-royal-gold transition hover:brightness-110 disabled:opacity-60 sm:text-sm"
            >
              <Upload className="h-4 w-4" />
              <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.md,.txt,image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  onUploadFiles(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />

            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                isCloudMode
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F3D37A] hover:bg-[#D4AF37]/20'
              }`}
            >
              {isCloudMode ? (
                <>
                  <Cloud className="h-4 w-4 text-emerald-400" />
                  <span className="hidden xl:inline max-w-[120px] truncate">{user?.email}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Demo Mode</span>
                  <UserCircle2 className="h-4 w-4 sm:hidden" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Row: File Type Filter Pills & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_OPTIONS.map((pill) => {
              const Icon = pill.icon;
              const isActive = activeFilter === pill.id;
              const count = countsByType?.[pill.id] ?? 0;

              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => onFilterChange(pill.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#B78B20] text-[#050814] shadow-[0_0_16px_rgba(212,175,55,0.4)]'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isActive ? 'bg-[#050814]/20 text-[#050814]' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B132B] px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-[#D4AF37]/60"
            >
              <option value="updated">Recently Updated</option>
              <option value="name">Name (A–Z)</option>
              <option value="size">File Size</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
