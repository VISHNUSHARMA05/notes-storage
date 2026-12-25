import { isSupabaseConfigured, STORAGE_BUCKET, supabase } from '../lib/supabaseClient';
import { createDemoFiles, DEMO_FOLDERS } from '../data/mockData';
import { detectFileType, FILE_TYPES, getSubtreeFolderIds } from '../utils/fileUtils';

const DEMO_STORAGE_KEY = 'notes_storage_demo_vault_v1';
const signedUrlCache = new Map();

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadDemoStore() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.folders) && Array.isArray(parsed.files)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and initialize fresh data
  }
  const initial = {
    folders: DEMO_FOLDERS,
    files: createDemoFiles(),
  };
  saveDemoStore(initial);
  return initial;
}

function saveDemoStore(store) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Fallback gracefully if localStorage quota is exceeded by large uploads
  }
}

export function resetDemoStore() {
  const fresh = {
    folders: DEMO_FOLDERS,
    files: createDemoFiles(),
  };
  saveDemoStore(fresh);
  return fresh;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read file bytes'));
    reader.readAsArrayBuffer(file);
  });
}

function isCloudActive(user) {
  return Boolean(isSupabaseConfigured && supabase && user);
}

export async function fetchWorkspaceData(user) {
  if (!isCloudActive(user)) {
    return loadDemoStore();
  }

  const [foldersRes, filesRes] = await Promise.all([
    supabase.from('folders').select('*').order('name', { ascending: true }),
    supabase.from('files').select('*').order('updated_at', { ascending: false }),
  ]);

  if (foldersRes.error) throw foldersRes.error;
  if (filesRes.error) throw filesRes.error;

  return {
    folders: foldersRes.data || [],
    files: filesRes.data || [],
  };
}

export async function createFolder({ name, parentId = null, accentColor = 'gold', user }) {
  const cleanName = name.trim();
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    const newFolder = {
      id: generateId('folder'),
      name: cleanName,
      parent_id: parentId,
      accent_color: accentColor,
      created_at: timestamp,
      updated_at: timestamp,
    };
    store.folders = [...store.folders, newFolder];
    saveDemoStore(store);
    return newFolder;
  }

  const { data, error } = await supabase
    .from('folders')
    .insert({
      user_id: user.id,
      name: cleanName,
      parent_id: parentId,
      accent_color: accentColor,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function renameFolder({ id, name, accentColor, user }) {
  const cleanName = name.trim();
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    let updated = null;
    store.folders = store.folders.map((folder) => {
      if (folder.id !== id) return folder;
      updated = {
        ...folder,
        name: cleanName,
        accent_color: accentColor || folder.accent_color,
        updated_at: timestamp,
      };
      return updated;
    });
    saveDemoStore(store);
    return updated;
  }

  const payload = { name: cleanName };
  if (accentColor) payload.accent_color = accentColor;

  const { data, error } = await supabase
    .from('folders')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function moveFolder({ id, newParentId, user }) {
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    let updated = null;
    store.folders = store.folders.map((folder) => {
      if (folder.id !== id) return folder;
      updated = { ...folder, parent_id: newParentId, updated_at: timestamp };
      return updated;
    });
    saveDemoStore(store);
    return updated;
  }

  const { data, error } = await supabase
    .from('folders')
    .update({ parent_id: newParentId })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createWrittenNote({ name, content, folderId = null, user }) {
  const cleanName = name.trim().endsWith('.md') || name.trim().endsWith('.txt')
    ? name.trim()
    : `${name.trim()}.md`;
  const sizeBytes = new Blob([content || '']).size;
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    const note = {
      id: generateId('note'),
      folder_id: folderId,
      name: cleanName,
      file_type: FILE_TYPES.NOTE,
      mime_type: 'text/markdown',
      size_bytes: sizeBytes,
      storage_path: null,
      preview_url: null,
      content: content || '',
      created_at: timestamp,
      updated_at: timestamp,
    };
    store.files = [note, ...store.files];
    saveDemoStore(store);
    return note;
  }

  const { data, error } = await supabase
    .from('files')
    .insert({
      user_id: user.id,
      folder_id: folderId,
      name: cleanName,
      file_type: FILE_TYPES.NOTE,
      mime_type: 'text/markdown',
      size_bytes: sizeBytes,
      content: content || '',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateWrittenNote({ id, name, content, user }) {
  const cleanName = name.trim();
  const sizeBytes = new Blob([content || '']).size;
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    let updated = null;
    store.files = store.files.map((file) => {
      if (file.id !== id) return file;
      updated = {
        ...file,
        name: cleanName,
        content: content || '',
        size_bytes: sizeBytes,
        updated_at: timestamp,
      };
      return updated;
    });
    saveDemoStore(store);
    return updated;
  }

  const { data, error } = await supabase
    .from('files')
    .update({
      name: cleanName,
      content: content || '',
      size_bytes: sizeBytes,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function uploadStudyFile({ file, folderId = null, user }) {
  const detectedType = detectFileType(file.name, file.type);
  const timestamp = new Date().toISOString();

  // If user uploads a .md or .txt file, store it as an editable written note directly
  if (detectedType === FILE_TYPES.NOTE) {
    const textContent = await file.text();
    return createWrittenNote({
      name: file.name,
      content: textContent,
      folderId,
      user,
    });
  }

  if (!isCloudActive(user)) {
    let previewUrl = null;
    let extractedContent = null;

    if (file.size <= 3 * 1024 * 1024) {
      previewUrl = await readFileAsDataUrl(file);
    } else {
      previewUrl = URL.createObjectURL(file);
    }

    if (detectedType === FILE_TYPES.WORD && /\.docx$/i.test(file.name)) {
      try {
        const mammoth = await import('mammoth');
        const arrayBuffer = await readFileAsArrayBuffer(file);
        const result = await mammoth.convertToHtml({ arrayBuffer });
        extractedContent = result.value || null;
      } catch {
        extractedContent = null;
      }
    }

    const store = loadDemoStore();
    const record = {
      id: generateId('file'),
      folder_id: folderId,
      name: file.name,
      file_type: detectedType,
      mime_type: file.type || 'application/octet-stream',
      size_bytes: file.size,
      storage_path: null,
      preview_url: previewUrl,
      content: extractedContent,
      created_at: timestamp,
      updated_at: timestamp,
    };
    store.files = [record, ...store.files];
    saveDemoStore(store);
    return record;
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${user.id}/${generateId('obj')}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error: insertError } = await supabase
    .from('files')
    .insert({
      user_id: user.id,
      folder_id: folderId,
      name: file.name,
      file_type: detectedType,
      mime_type: file.type || 'application/octet-stream',
      size_bytes: file.size,
      storage_path: storagePath,
    })
    .select()
    .single();

  if (insertError) {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    throw insertError;
  }

  return data;
}

export async function renameFile({ id, name, user }) {
  const cleanName = name.trim();
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    let updated = null;
    store.files = store.files.map((file) => {
      if (file.id !== id) return file;
      updated = { ...file, name: cleanName, updated_at: timestamp };
      return updated;
    });
    saveDemoStore(store);
    return updated;
  }

  const { data, error } = await supabase
    .from('files')
    .update({ name: cleanName })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function moveFile({ id, newFolderId, user }) {
  const timestamp = new Date().toISOString();

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    let updated = null;
    store.files = store.files.map((file) => {
      if (file.id !== id) return file;
      updated = { ...file, folder_id: newFolderId, updated_at: timestamp };
      return updated;
    });
    saveDemoStore(store);
    return updated;
  }

  const { data, error } = await supabase
    .from('files')
    .update({ folder_id: newFolderId })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteFolderPermanently({ folderId, allFolders, allFiles, user }) {
  const subtreeIds = getSubtreeFolderIds(folderId, allFolders);
  const subtreeSet = new Set(subtreeIds);
  const filesToDelete = allFiles.filter((f) => f.folder_id && subtreeSet.has(f.folder_id));

  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    store.folders = store.folders.filter((f) => !subtreeSet.has(f.id));
    store.files = store.files.filter((f) => !f.folder_id || !subtreeSet.has(f.folder_id));
    saveDemoStore(store);
    return;
  }

  const storagePaths = filesToDelete.map((f) => f.storage_path).filter(Boolean);
  if (storagePaths.length > 0) {
    await supabase.storage.from(STORAGE_BUCKET).remove(storagePaths);
  }

  const { error } = await supabase.from('folders').delete().eq('id', folderId);
  if (error) throw error;
}

export async function deleteFilePermanently({ file, user }) {
  if (!isCloudActive(user)) {
    const store = loadDemoStore();
    store.files = store.files.filter((f) => f.id !== file.id);
    saveDemoStore(store);
    return;
  }

  if (file.storage_path) {
    await supabase.storage.from(STORAGE_BUCKET).remove([file.storage_path]);
    signedUrlCache.delete(file.storage_path);
  }

  const { error } = await supabase.from('files').delete().eq('id', file.id);
  if (error) throw error;
}

export async function getFilePreviewUrl({ file, user }) {
  if (!file) return null;
  if (file.preview_url) return file.preview_url;

  if (!isCloudActive(user) || !file.storage_path) {
    return null;
  }

  const cached = signedUrlCache.get(file.storage_path);
  if (cached && cached.expiresAt > Date.now() + 30000) {
    return cached.url;
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(file.storage_path, 3600);

  if (error) throw error;
  if (data?.signedUrl) {
    signedUrlCache.set(file.storage_path, {
      url: data.signedUrl,
      expiresAt: Date.now() + 3500 * 1000,
    });
    return data.signedUrl;
  }
  return null;
}

export async function downloadStudyFile({ file, user }) {
  if (file.file_type === FILE_TYPES.NOTE) {
    const blob = new Blob([file.content || ''], { type: 'text/markdown;charset=utf-8' });
    triggerBrowserDownload(URL.createObjectURL(blob), file.name, true);
    return;
  }

  const url = await getFilePreviewUrl({ file, user });
  if (url) {
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      triggerBrowserDownload(url, file.name, false);
      return;
    }
    const res = await fetch(url);
    const blob = await res.blob();
    triggerBrowserDownload(URL.createObjectURL(blob), file.name, true);
    return;
  }

  // Demo fallback for Word documents without raw binary
  if (file.file_type === FILE_TYPES.WORD && file.content) {
    const htmlDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${file.name}</title></head><body>${file.content}</body></html>`;
    const blob = new Blob([htmlDoc], { type: 'application/msword' });
    triggerBrowserDownload(URL.createObjectURL(blob), file.name, true);
  }
}

function triggerBrowserDownload(href, filename, revokeAfter = false) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename || 'study-file';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfter) {
    setTimeout(() => URL.revokeObjectURL(href), 3000);
  }
}
