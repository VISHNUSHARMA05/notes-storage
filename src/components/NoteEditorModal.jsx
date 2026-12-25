import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import {
  Bold,
  CheckSquare,
  Code,
  Columns2,
  Download,
  Eye,
  Heading2,
  Italic,
  List,
  NotebookPen,
  Quote,
  Save,
  Table,
  X,
} from 'lucide-react';

marked.setOptions({
  breaks: true,
  gfm: true,
});

export default function NoteEditorModal({
  note,
  folderPathLabel,
  onSave,
  onDownload,
  onClose,
}) {
  const isNew = !note?.id;
  const [title, setTitle] = useState(note?.name || 'Untitled Study Note.md');
  const [content, setContent] = useState(
    note?.content ||
      `# Lecture Notes\n\n> Summary key takeaways here...\n\n## Key Concepts\n- Concept 1\n- Concept 2\n\n- [ ] Review practice questions\n`
  );
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 900 ? 'split' : 'write'
  );
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef(null);

  const sanitizedHtml = useMemo(() => {
    const rawHtml = marked.parse(content || '');
    return DOMPurify.sanitize(rawHtml);
  }, [content]);

  const wordCount = useMemo(() => {
    const cleaned = content.trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
  }, [content]);

  const handleSave = useCallback(async () => {
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    try {
      await onSave({
        id: note?.id || null,
        name: title.trim(),
        content,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  }, [title, isSaving, onSave, note?.id, content, onClose]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, onClose]);

  const insertSnippet = (before, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const updated = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(updated);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#070C1F]/95 shadow-royal-gold"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1128]/90 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F3D37A]">
              <NotebookPen className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full bg-transparent font-display text-base font-bold text-white outline-none placeholder:text-slate-500 focus:text-[#F3D37A] sm:text-lg"
              />
              <p className="truncate text-[11px] text-slate-400">
                Location: <span className="text-blue-300">{folderPathLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switcher */}
            <div className="flex rounded-xl border border-white/10 bg-[#050814] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('write')}
                className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                  viewMode === 'write'
                    ? 'bg-blue-600/30 text-blue-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`hidden items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition sm:inline-flex ${
                  viewMode === 'split'
                    ? 'bg-blue-600/30 text-blue-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Split
              </button>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition ${
                  viewMode === 'preview'
                    ? 'bg-blue-600/30 text-blue-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>

            {!isNew && onDownload && (
              <button
                type="button"
                onClick={() => onDownload({ ...note, name: title, content })}
                title="Export as Markdown (.md)"
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/15 hover:text-blue-300"
              >
                <Download className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!title.trim() || isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3D37A] via-[#D4AF37] to-[#B78B20] px-4 py-2 text-xs font-bold text-[#050814] shadow-royal-gold transition hover:brightness-110 disabled:opacity-50 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : 'Save Note'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white"
              aria-label="Close editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Formatting Toolbar */}
        {viewMode !== 'preview' && (
          <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-[#080E24] px-4 py-2">
            <button
              type="button"
              onClick={() => insertSnippet('## ', '', 'Section Heading')}
              title="Heading"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Heading2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('**', '**', 'bold text')}
              title="Bold"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('*', '*', 'italic text')}
              title="Italic"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('\n- ', '', 'Bullet item')}
              title="Bullet List"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('\n- [ ] ', '', 'Study task')}
              title="Checklist"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <CheckSquare className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('\n> ', '', 'Important theorem or quote')}
              title="Blockquote"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Quote className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('\n```\n', '\n```\n', '// Code snippet')}
              title="Code Block"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Code className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                insertSnippet(
                  '\n| Column 1 | Column 2 |\n| --- | --- |\n| Value A | Value B |\n',
                  '',
                  ''
                )
              }
              title="Insert Table"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#F3D37A]"
            >
              <Table className="h-4 w-4" />
            </button>
            <span className="ml-auto hidden text-[11px] text-slate-500 md:inline">
              Tip: Press Ctrl+S / Cmd+S to save quickly
            </span>
          </div>
        )}

        {/* Editor & Live Preview Split Pane */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {viewMode !== 'preview' && (
            <div
              className={`flex h-full flex-col ${
                viewMode === 'split' ? 'w-1/2 border-r border-white/10' : 'w-full'
              }`}
            >
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write lecture notes, algorithms, formulas, or exam summaries in Markdown..."
                className="h-full w-full resize-none bg-[#050917] p-5 font-mono text-sm leading-relaxed text-slate-100 outline-none placeholder:text-slate-600"
              />
            </div>
          )}

          {viewMode !== 'write' && (
            <div
              className={`h-full overflow-y-auto bg-[#080F26]/70 p-6 ${
                viewMode === 'split' ? 'w-1/2' : 'w-full'
              }`}
            >
              <div
                className="royal-prose max-w-none"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#0A1128]/90 px-5 py-2 text-xs text-slate-400">
          <span>Markdown Rich-Text Study Note</span>
          <div className="flex items-center gap-4">
            <span>{wordCount} words</span>
            <span>{content.length} chars</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
