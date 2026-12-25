import { buildSampleDiagramDataUrl, buildSamplePdfDataUrl } from '../utils/fileUtils.js';

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
const daysAgo = (d) => new Date(now - d * 86400 * 1000).toISOString();

export const DEMO_FOLDERS = [
  {
    id: 'folder-sem4',
    name: 'Semester 4',
    parent_id: null,
    accent_color: 'gold',
    created_at: daysAgo(14),
    updated_at: hoursAgo(2),
  },
  {
    id: 'folder-dsa',
    name: 'DSA',
    parent_id: 'folder-sem4',
    accent_color: 'sapphire',
    created_at: daysAgo(12),
    updated_at: hoursAgo(3),
  },
  {
    id: 'folder-dsa-u1',
    name: 'Unit 1 - Arrays & Recursion',
    parent_id: 'folder-dsa',
    accent_color: 'sapphire',
    created_at: daysAgo(10),
    updated_at: daysAgo(4),
  },
  {
    id: 'folder-dsa-u2',
    name: 'Unit 2 - Trees & Graphs',
    parent_id: 'folder-dsa',
    accent_color: 'gold',
    created_at: daysAgo(8),
    updated_at: hoursAgo(1),
  },
  {
    id: 'folder-os',
    name: 'Operating Systems',
    parent_id: 'folder-sem4',
    accent_color: 'emerald',
    created_at: daysAgo(11),
    updated_at: daysAgo(1),
  },
  {
    id: 'folder-os-sched',
    name: 'Scheduling & Deadlocks',
    parent_id: 'folder-os',
    accent_color: 'emerald',
    created_at: daysAgo(6),
    updated_at: daysAgo(1),
  },
  {
    id: 'folder-discrete',
    name: 'Discrete Mathematics',
    parent_id: 'folder-sem4',
    accent_color: 'amethyst',
    created_at: daysAgo(9),
    updated_at: daysAgo(2),
  },
  {
    id: 'folder-sem3',
    name: 'Semester 3 Archive',
    parent_id: null,
    accent_color: 'sapphire',
    created_at: daysAgo(45),
    updated_at: daysAgo(20),
  },
  {
    id: 'folder-dbms',
    name: 'DBMS & SQL',
    parent_id: 'folder-sem3',
    accent_color: 'gold',
    created_at: daysAgo(40),
    updated_at: daysAgo(15),
  },
  {
    id: 'folder-exams',
    name: 'Exam Prep & Timetables',
    parent_id: null,
    accent_color: 'crimson',
    created_at: daysAgo(5),
    updated_at: hoursAgo(5),
  },
];

export function createDemoFiles() {
  const bstDiagramUri = buildSampleDiagramDataUrl('bst');
  const roadmapUri = buildSampleDiagramDataUrl('roadmap');

  const graphPdfUri = buildSamplePdfDataUrl('DSA Unit 2 — Graph Algorithms Cheat Sheet', [
    '1. Breadth-First Search (BFS) - Queue, O(V + E), unweighted shortest paths.',
    '2. Depth-First Search (DFS) - Stack/Recursion, O(V + E), topological sort & cycles.',
    '3. Dijkstra Shortest Path - Min-Heap, O((V + E) log V), non-negative edge weights.',
    '4. Bellman-Ford - O(V * E), detects negative weight cycles.',
    '5. Kruskal & Prim MST - Greedy minimum spanning tree algorithms.',
    '6. AVL & Red-Black Trees - Self-balancing BSTs guaranteeing O(log n) height.',
  ]);

  const osPdfUri = buildSamplePdfDataUrl('Operating Systems — CPU Scheduling Reference', [
    'FCFS: Non-preemptive, simple queue, susceptible to Convoy Effect.',
    'SJF / SRTF: Optimal average waiting time, requires burst time prediction.',
    'Round Robin: Time quantum q balances turnaround time and response latency.',
    'Banker Algorithm: Evaluates safe state sequence before granting resource requests.',
  ]);

  return [
    {
      id: 'file-avl-note',
      folder_id: 'folder-dsa-u2',
      name: 'AVL Tree Rotations & Complexity.md',
      file_type: 'note',
      mime_type: 'text/markdown',
      size_bytes: 1840,
      storage_path: null,
      preview_url: null,
      content: `# AVL Trees & Self-Balancing Rotations

> Balance Factor **BF(node)** = \`height(left) - height(right)\` must stay in \`{-1, 0, +1}\`.

## 4 Rotation Cases
1. **LL Case** -> Single **Right Rotation** on unbalanced ancestor.
2. **RR Case** -> Single **Left Rotation** on unbalanced ancestor.
3. **LR Case** -> **Left Rotation** on left child, then **Right Rotation** on ancestor.
4. **RL Case** -> **Right Rotation** on right child, then **Left Rotation** on ancestor.

## Complexity Summary
| Operation | Average | Worst Case |
| --- | --- | --- |
| Search | \`O(log n)\` | \`O(log n)\` |
| Insert | \`O(log n)\` | \`O(log n)\` |
| Delete | \`O(log n)\` | \`O(log n)\` |

\`\`\`js
function getBalance(node) {
  if (!node) return 0;
  return height(node.left) - height(node.right);
}
\`\`\`

- [x] Revise LL & LR rotations with dry-run examples
- [ ] Solve 5 LeetCode BST balance problems before Friday`,
      created_at: daysAgo(4),
      updated_at: hoursAgo(1),
    },
    {
      id: 'file-bst-img',
      folder_id: 'folder-dsa-u2',
      name: 'BST_Balanced_Diagram.png',
      file_type: 'image',
      mime_type: 'image/png',
      size_bytes: 245760,
      storage_path: null,
      preview_url: bstDiagramUri,
      content: null,
      created_at: daysAgo(3),
      updated_at: daysAgo(3),
    },
    {
      id: 'file-graph-pdf',
      folder_id: 'folder-dsa-u2',
      name: 'Graph_Algorithms_CheatSheet.pdf',
      file_type: 'pdf',
      mime_type: 'application/pdf',
      size_bytes: 412800,
      storage_path: null,
      preview_url: graphPdfUri,
      content: null,
      created_at: daysAgo(2),
      updated_at: daysAgo(2),
    },
    {
      id: 'file-dsa-docx',
      folder_id: 'folder-dsa-u2',
      name: 'DSA_Assignment_2_Solutions.docx',
      file_type: 'word',
      mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size_bytes: 189440,
      storage_path: null,
      preview_url: null,
      content: `<h2>DSA Assignment 2 — Written Solutions</h2>
<p><strong>Course:</strong> CS-402 Data Structures &amp; Algorithms &nbsp;|&nbsp; <strong>Unit:</strong> 2 (Trees &amp; Graphs)</p>
<h3>Q1. Prove the maximum number of nodes in a binary tree of height h</h3>
<p>A binary tree of height h has at most 2^(h+1) - 1 nodes when every level from 0 to h is completely filled. By geometric series summation: 1 + 2 + 4 + ... + 2^h = 2^(h+1) - 1.</p>
<h3>Q2. Topological Sort using Kahn's Algorithm</h3>
<p>Compute in-degree for every vertex, enqueue all vertices with in-degree 0, and repeatedly pop while decrementing neighbor in-degrees. If processed count &lt; |V|, a directed cycle exists.</p>`,
      created_at: daysAgo(5),
      updated_at: daysAgo(1),
    },
    {
      id: 'file-recursion-note',
      folder_id: 'folder-dsa-u1',
      name: 'Master Theorem Quick Guide.md',
      file_type: 'note',
      mime_type: 'text/markdown',
      size_bytes: 980,
      storage_path: null,
      preview_url: null,
      content: `# Master Theorem for Divide & Conquer

For recurrences of the form \`T(n) = aT(n/b) + f(n)\`:
- Compare \`f(n)\` against \`n^(log_b a)\`
- **Case 1:** Leaves dominate -> \`Theta(n^(log_b a))\`
- **Case 2:** Balanced -> \`Theta(n^(log_b a) * log n)\`
- **Case 3:** Root dominates -> \`Theta(f(n))\``,
      created_at: daysAgo(7),
      updated_at: daysAgo(7),
    },
    {
      id: 'file-os-note',
      folder_id: 'folder-os-sched',
      name: 'Bankers Algorithm Walkthrough.md',
      file_type: 'note',
      mime_type: 'text/markdown',
      size_bytes: 1320,
      storage_path: null,
      preview_url: null,
      content: `# Deadlock Avoidance — Banker's Algorithm

1. Compute \`Need[i][j] = Max[i][j] - Allocation[i][j]\`.
2. Initialize \`Work = Available\` and \`Finish[i] = false\`.
3. Find a process \`i\` where \`Finish[i] == false\` and \`Need[i] <= Work\`.
4. Grant temporarily: \`Work += Allocation[i]\`, mark \`Finish[i] = true\`.
5. If all processes finish, the system is in a **Safe State**!`,
      created_at: daysAgo(4),
      updated_at: daysAgo(2),
    },
    {
      id: 'file-os-pdf',
      folder_id: 'folder-os-sched',
      name: 'CPU_Scheduling_Slides.pdf',
      file_type: 'pdf',
      mime_type: 'application/pdf',
      size_bytes: 658200,
      storage_path: null,
      preview_url: osPdfUri,
      content: null,
      created_at: daysAgo(3),
      updated_at: daysAgo(3),
    },
    {
      id: 'file-discrete-note',
      folder_id: 'folder-discrete',
      name: 'Graph Theory & Euler Circuits.md',
      file_type: 'note',
      mime_type: 'text/markdown',
      size_bytes: 860,
      storage_path: null,
      preview_url: null,
      content: `# Euler & Hamilton Theorems

- **Euler Circuit:** Connected graph where *every vertex* has even degree.
- **Euler Path:** Connected graph with *exactly 0 or 2* vertices of odd degree.
- **Euler Planar Formula:** \`V - E + F = 2\`.`,
      created_at: daysAgo(8),
      updated_at: daysAgo(5),
    },
    {
      id: 'file-dbms-docx',
      folder_id: 'folder-dbms',
      name: 'Normalization_3NF_BCNF_Report.docx',
      file_type: 'word',
      mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size_bytes: 274100,
      storage_path: null,
      preview_url: null,
      content: `<h2>Database Normalization — 1NF through BCNF</h2>
<p><strong>1NF:</strong> Atomic domain values, no repeating groups.</p>
<p><strong>2NF:</strong> In 1NF and no partial dependencies on composite primary keys.</p>
<p><strong>3NF:</strong> No transitive dependencies of non-prime attributes.</p>
<p><strong>BCNF:</strong> For every non-trivial functional dependency X -&gt; Y, X is a superkey.</p>`,
      created_at: daysAgo(19),
      updated_at: daysAgo(16),
    },
    {
      id: 'file-exam-roadmap',
      folder_id: 'folder-exams',
      name: 'Finals_Study_Roadmap.webp',
      file_type: 'image',
      mime_type: 'image/webp',
      size_bytes: 312400,
      storage_path: null,
      preview_url: roadmapUri,
      content: null,
      created_at: daysAgo(2),
      updated_at: hoursAgo(6),
    },
    {
      id: 'file-root-scratch',
      folder_id: null,
      name: 'Quick Lecture Scratchpad.md',
      file_type: 'note',
      mime_type: 'text/markdown',
      size_bytes: 640,
      storage_path: null,
      preview_url: null,
      content: `# Semester 4 Quick Scratchpad

Welcome to **Notes Storage**!
- Drag this note or any folder onto another folder (or into the **3D Dustbin** below!).
- Click **Semester 4 > DSA > Unit 2** to explore nested subjects, images, PDFs, Word docs, and Markdown notes.
- Connect your Supabase URL & Anon Key in \`.env.local\` anytime for live multi-device cloud sync.`,
      created_at: daysAgo(1),
      updated_at: hoursAgo(3),
    },
  ];
}
