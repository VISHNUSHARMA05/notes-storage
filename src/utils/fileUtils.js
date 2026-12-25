export const FILE_TYPES = {
  IMAGE: 'image',
  PDF: 'pdf',
  WORD: 'word',
  NOTE: 'note',
};

export const FOLDER_ACCENTS = {
  gold: {
    label: 'Royal Gold',
    border: 'rgba(212, 175, 55, 0.55)',
    glow: 'rgba(212, 175, 55, 0.35)',
    tab: 'from-[#F3D37A] via-[#D4AF37] to-[#9E7B1C]',
    badge: 'bg-[#D4AF37]/15 text-[#F3D37A] border-[#D4AF37]/40',
    dot: '#D4AF37',
  },
  sapphire: {
    label: 'Electric Sapphire',
    border: 'rgba(59, 130, 246, 0.55)',
    glow: 'rgba(59, 130, 246, 0.35)',
    tab: 'from-[#60A5FA] via-[#2563EB] to-[#1D4ED8]',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-400/40',
    dot: '#3B82F6',
  },
  emerald: {
    label: 'Emerald Jade',
    border: 'rgba(16, 185, 129, 0.55)',
    glow: 'rgba(16, 185, 129, 0.3)',
    tab: 'from-[#6EE7B7] via-[#10B981] to-[#047857]',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
    dot: '#10B981',
  },
  amethyst: {
    label: 'Royal Amethyst',
    border: 'rgba(168, 85, 247, 0.55)',
    glow: 'rgba(168, 85, 247, 0.32)',
    tab: 'from-[#D8B4FE] via-[#A855F7] to-[#7E22CE]',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-400/40',
    dot: '#A855F7',
  },
  crimson: {
    label: 'Imperial Ruby',
    border: 'rgba(244, 63, 94, 0.55)',
    glow: 'rgba(244, 63, 94, 0.3)',
    tab: 'from-[#FDA4AF] via-[#F43F5E] to-[#BE123C]',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-400/40',
    dot: '#F43F5E',
  },
};

export function detectFileType(fileName = '', mimeType = '') {
  const lower = fileName.toLowerCase();
  const mime = mimeType.toLowerCase();

  if (
    mime.startsWith('image/') ||
    /\.(jpe?g|png|webp|gif|svg)$/i.test(lower)
  ) {
    return FILE_TYPES.IMAGE;
  }
  if (mime === 'application/pdf' || /\.pdf$/i.test(lower)) {
    return FILE_TYPES.PDF;
  }
  if (
    mime.includes('word') ||
    mime.includes('officedocument.wordprocessingml') ||
    /\.(docx?|rtf)$/i.test(lower)
  ) {
    return FILE_TYPES.WORD;
  }
  return FILE_TYPES.NOTE;
}

export function isSupportedUpload(file) {
  const lower = (file?.name || '').toLowerCase();
  const mime = (file?.type || '').toLowerCase();
  return (
    /\.(jpe?g|png|webp|pdf|docx?|md|txt)$/i.test(lower) ||
    mime.startsWith('image/') ||
    mime === 'application/pdf' ||
    mime === 'application/msword' ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mime.startsWith('text/')
  );
}

export function formatFileSize(bytes = 0) {
  if (!bytes || bytes <= 0) return '1 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

export function formatRelativeDate(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getFolderPath(folderId, folders = []) {
  if (!folderId) return [];
  const map = new Map(folders.map((f) => [f.id, f]));
  const chain = [];
  const visited = new Set();
  let current = map.get(folderId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    chain.unshift(current);
    current = current.parent_id ? map.get(current.parent_id) : null;
  }
  return chain;
}

export function getFolderPathLabel(folderId, folders = []) {
  const path = getFolderPath(folderId, folders);
  if (path.length === 0) return 'Home';
  return `Home > ${path.map((f) => f.name).join(' > ')}`;
}

export function isDescendantFolder(candidateTargetId, sourceFolderId, folders = []) {
  if (!sourceFolderId || !candidateTargetId) return false;
  if (candidateTargetId === sourceFolderId) return true;
  const map = new Map(folders.map((f) => [f.id, f]));
  const visited = new Set();
  let cursor = map.get(candidateTargetId);
  while (cursor && !visited.has(cursor.id)) {
    if (cursor.parent_id === sourceFolderId) return true;
    visited.add(cursor.id);
    cursor = cursor.parent_id ? map.get(cursor.parent_id) : null;
  }
  return false;
}

export function getSubtreeFolderIds(rootFolderId, folders = []) {
  const ids = new Set([rootFolderId]);
  let added = true;
  while (added) {
    added = false;
    for (const folder of folders) {
      if (folder.parent_id && ids.has(folder.parent_id) && !ids.has(folder.id)) {
        ids.add(folder.id);
        added = true;
      }
    }
  }
  return Array.from(ids);
}

/**
 * Generates a valid, self-contained single-page PDF Data URL for Demo Mode previews.
 */
export function buildSamplePdfDataUrl(title = 'Study Sheet', lines = []) {
  const sanitizePdfText = (txt) =>
    String(txt)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/[^\x20-\x7E]/g, ' ');

  const textOps = [
    'BT',
    '/F1 18 Tf',
    '54 745 Td',
    `(${sanitizePdfText(title)}) Tj`,
    '/F1 11 Tf',
    '0 -26 Td',
  ];

  lines.forEach((line, idx) => {
    if (idx > 0) textOps.push('0 -18 Td');
    textOps.push(`(${sanitizePdfText(line)}) Tj`);
  });
  textOps.push('ET');

  const streamContent = textOps.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return `data:application/pdf;base64,${btoa(pdf)}`;
}

/**
 * Generates crisp embedded vector SVG study diagrams encoded as Data URIs for Demo Mode.
 */
export function buildSampleDiagramDataUrl(variant = 'bst') {
  const svgBst = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#050814"/>
        <stop offset="100%" stop-color="#0D193B"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F3D37A"/>
        <stop offset="100%" stop-color="#D4AF37"/>
      </linearGradient>
    </defs>
    <rect width="900" height="540" fill="url(#bg)"/>
    <g opacity="0.15" stroke="#3B82F6" stroke-width="1">
      <line x1="0" y1="90" x2="900" y2="90"/><line x1="0" y1="180" x2="900" y2="180"/>
      <line x1="0" y1="270" x2="900" y2="270"/><line x1="0" y1="360" x2="900" y2="360"/>
      <line x1="150" y1="0" x2="150" y2="540"/><line x1="300" y1="0" x2="300" y2="540"/>
      <line x1="450" y1="0" x2="450" y2="540"/><line x1="600" y1="0" x2="600" y2="540"/>
      <line x1="750" y1="0" x2="750" y2="540"/>
    </g>
    <text x="48" y="54" fill="#F3D37A" font-family="system-ui,sans-serif" font-size="24" font-weight="700">AVL Balanced Binary Search Tree — LL &amp; LR Rotations</text>
    <text x="48" y="82" fill="#93C5FD" font-family="system-ui,sans-serif" font-size="14">Balance Factor BF(v) = height(left) - height(right) in {-1, 0, +1}</text>
    <g stroke="#60A5FA" stroke-width="3" opacity="0.85">
      <line x1="450" y1="150" x2="270" y2="255"/>
      <line x1="450" y1="150" x2="630" y2="255"/>
      <line x1="270" y1="255" x2="175" y2="375"/>
      <line x1="270" y1="255" x2="365" y2="375"/>
      <line x1="630" y1="255" x2="535" y2="375"/>
      <line x1="630" y1="255" x2="725" y2="375"/>
    </g>
    <g font-family="system-ui,sans-serif" text-anchor="middle">
      <circle cx="450" cy="150" r="36" fill="#0F1B3D" stroke="url(#gold)" stroke-width="3.5"/>
      <text x="450" y="156" fill="#F3D37A" font-size="20" font-weight="700">42</text>
      <text x="506" y="148" fill="#6EE7B7" font-size="12">BF: 0</text>
      <circle cx="270" cy="255" r="32" fill="#0F1B3D" stroke="#3B82F6" stroke-width="3"/>
      <text x="270" y="261" fill="#F8FAFC" font-size="18" font-weight="600">24</text>
      <circle cx="630" cy="255" r="32" fill="#0F1B3D" stroke="#3B82F6" stroke-width="3"/>
      <text x="630" y="261" fill="#F8FAFC" font-size="18" font-weight="600">68</text>
      <circle cx="175" cy="375" r="28" fill="#0F1B3D" stroke="#60A5FA" stroke-width="2.5"/>
      <text x="175" y="381" fill="#E2E8F0" font-size="16" font-weight="600">12</text>
      <circle cx="365" cy="375" r="28" fill="#0F1B3D" stroke="#60A5FA" stroke-width="2.5"/>
      <text x="365" y="381" fill="#E2E8F0" font-size="16" font-weight="600">33</text>
      <circle cx="535" cy="375" r="28" fill="#0F1B3D" stroke="#60A5FA" stroke-width="2.5"/>
      <text x="535" y="381" fill="#E2E8F0" font-size="16" font-weight="600">55</text>
      <circle cx="725" cy="375" r="28" fill="#0F1B3D" stroke="#D4AF37" stroke-width="2.5"/>
      <text x="725" y="381" fill="#F3D37A" font-size="16" font-weight="600">89</text>
    </g>
    <rect x="48" y="444" width="804" height="58" rx="12" fill="rgba(15,23,48,0.8)" stroke="rgba(212,175,55,0.4)"/>
    <text x="72" y="479" fill="#CBD5E1" font-family="monospace" font-size="15">Search / Insert / Delete Worst-Case: O(log n)   |   Space Complexity: O(n)</text>
  </svg>`;

  const svgRoadmap = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540">
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#070B1E"/>
        <stop offset="100%" stop-color="#141E46"/>
      </linearGradient>
    </defs>
    <rect width="900" height="540" fill="url(#bg2)"/>
    <text x="50" y="64" fill="#F3D37A" font-family="system-ui,sans-serif" font-size="28" font-weight="700">Finals Sprint — Weekly Revision Schedule</text>
    <text x="50" y="96" fill="#94A3B8" font-family="system-ui,sans-serif" font-size="15">Semester 4 Core Subjects &amp; Practice Blocks</text>
    <g font-family="system-ui,sans-serif">
      <rect x="50" y="135" width="245" height="330" rx="16" fill="#0D1633" stroke="#D4AF37" stroke-width="2"/>
      <text x="74" y="178" fill="#F3D37A" font-size="18" font-weight="700">Week 1: DSA</text>
      <text x="74" y="216" fill="#E2E8F0" font-size="14">• Trees, AVL &amp; Heaps</text>
      <text x="74" y="248" fill="#E2E8F0" font-size="14">• Dijkstra &amp; Bellman-Ford</text>
      <text x="74" y="280" fill="#E2E8F0" font-size="14">• Dynamic Programming</text>
      <text x="74" y="312" fill="#E2E8F0" font-size="14">• 25 Timed Problems</text>

      <rect x="328" y="135" width="245" height="330" rx="16" fill="#0D1633" stroke="#3B82F6" stroke-width="2"/>
      <text x="352" y="178" fill="#60A5FA" font-size="18" font-weight="700">Week 2: OS</text>
      <text x="352" y="216" fill="#E2E8F0" font-size="14">• CPU Scheduling Metrics</text>
      <text x="352" y="248" fill="#E2E8F0" font-size="14">• Deadlock &amp; Banker Algo</text>
      <text x="352" y="280" fill="#E2E8F0" font-size="14">• Paging &amp; Page Faults</text>
      <text x="352" y="312" fill="#E2E8F0" font-size="14">• Past Year Papers</text>

      <rect x="606" y="135" width="245" height="330" rx="16" fill="#0D1633" stroke="#A855F7" stroke-width="2"/>
      <text x="630" y="178" fill="#D8B4FE" font-size="18" font-weight="700">Week 3: Discrete</text>
      <text x="630" y="216" fill="#E2E8F0" font-size="14">• Recurrence Relations</text>
      <text x="630" y="248" fill="#E2E8F0" font-size="14">• Planar Graphs &amp; Euler</text>
      <text x="630" y="280" fill="#E2E8F0" font-size="14">• Group Theory Proofs</text>
      <text x="630" y="312" fill="#E2E8F0" font-size="14">• Full Mock Exam</text>
    </g>
  </svg>`;

  const raw = variant === 'roadmap' ? svgRoadmap : svgBst;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`;
}
