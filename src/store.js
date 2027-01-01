'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const EMPTY_STORE = {
  users: {},
  sessions: {},
  conversations: {},
};

let cache = null;
let writeQueue = Promise.resolve();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore() {
  if (cache) return cache;
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    cache = { users: {}, sessions: {}, conversations: {} };
    fs.writeFileSync(STORE_PATH, JSON.stringify(cache, null, 2), 'utf8');
    return cache;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    cache = {
      users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      conversations:
        parsed.conversations && typeof parsed.conversations === 'object'
          ? parsed.conversations
          : {},
    };
  } catch (err) {
    console.error('[store] Failed to parse store.json, starting fresh:', err.message);
    cache = structuredClone ? structuredClone(EMPTY_STORE) : { users: {}, sessions: {}, conversations: {} };
  }
  return cache;
}

function persistStore() {
  const snapshot = JSON.stringify(loadStore(), null, 2);
  writeQueue = writeQueue
    .then(async () => {
      ensureDataDir();
      const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
      await fs.promises.writeFile(tmpPath, snapshot, 'utf8');
      await fs.promises.rename(tmpPath, STORE_PATH);
    })
    .catch((err) => {
      console.error('[store] Failed to persist store.json:', err);
    });
  return writeQueue;
}

function cleanupExpiredSessions() {
  const store = loadStore();
  const now = Date.now();
  let changed = false;
  for (const [tokenHash, session] of Object.entries(store.sessions)) {
    if (!session || session.expiresAt <= now) {
      delete store.sessions[tokenHash];
      changed = true;
    }
  }
  if (changed) {
    void persistStore();
  }
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

// ---------- Users ----------

async function upsertUser({ id, email, name, picture }) {
  const store = loadStore();
  const now = Date.now();
  const existing = store.users[id];
  store.users[id] = {
    id,
    email: email || existing?.email || '',
    name: name || existing?.name || 'User',
    picture: picture || existing?.picture || '',
    createdAt: existing?.createdAt || now,
    lastLoginAt: now,
  };
  await persistStore();
  return store.users[id];
}

function getUserById(userId) {
  const store = loadStore();
  return store.users[userId] || null;
}

// ---------- Sessions ----------

async function createSession(userId, ttlMs = 7 * 24 * 60 * 60 * 1000) {
  cleanupExpiredSessions();
  const store = loadStore();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  store.sessions[tokenHash] = {
    userId,
    createdAt: now,
    expiresAt: now + ttlMs,
  };
  await persistStore();
  return { rawToken, expiresAt: now + ttlMs };
}

function getSessionUser(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const store = loadStore();
  const session = store.sessions[hashToken(rawToken)];
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    delete store.sessions[hashToken(rawToken)];
    void persistStore();
    return null;
  }
  return store.users[session.userId] || null;
}

async function deleteSession(rawToken) {
  if (!rawToken) return;
  const store = loadStore();
  const key = hashToken(rawToken);
  if (store.sessions[key]) {
    delete store.sessions[key];
    await persistStore();
  }
}

// ---------- Conversations ----------

function listConversations(userId, query = '') {
  const store = loadStore();
  const q = query.trim().toLowerCase();
  return Object.values(store.conversations)
    .filter((c) => c.userId === userId)
    .filter((c) => {
      if (!q) return true;
      if ((c.title || '').toLowerCase().includes(q)) return true;
      return (c.messages || []).some((m) => (m.text || '').toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    })
    .map((c) => ({
      id: c.id,
      title: c.title,
      pinned: Boolean(c.pinned),
      modelMode: c.modelMode || 'flash',
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      messageCount: (c.messages || []).length,
    }));
}

function getConversation(userId, conversationId) {
  const store = loadStore();
  const conv = store.conversations[conversationId];
  if (!conv || conv.userId !== userId) return null;
  return conv;
}

async function createConversation(userId, { title, modelMode = 'flash' } = {}) {
  const store = loadStore();
  const now = Date.now();
  const id = crypto.randomUUID();
  const conv = {
    id,
    userId,
    title: (title || '').trim().slice(0, 80) || 'محادثة جديدة',
    pinned: false,
    modelMode: modelMode === 'pro' ? 'pro' : 'flash',
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  store.conversations[id] = conv;
  await persistStore();
  return conv;
}

async function updateConversation(userId, conversationId, patch) {
  const store = loadStore();
  const conv = store.conversations[conversationId];
  if (!conv || conv.userId !== userId) return null;
  if (typeof patch.title === 'string') {
    const cleaned = patch.title.trim().slice(0, 80);
    if (cleaned) conv.title = cleaned;
  }
  if (typeof patch.pinned === 'boolean') {
    conv.pinned = patch.pinned;
  }
  if (patch.modelMode === 'flash' || patch.modelMode === 'pro') {
    conv.modelMode = patch.modelMode;
  }
  conv.updatedAt = Date.now();
  await persistStore();
  return conv;
}

async function deleteConversation(userId, conversationId) {
  const store = loadStore();
  const conv = store.conversations[conversationId];
  if (!conv || conv.userId !== userId) return false;
  delete store.conversations[conversationId];
  await persistStore();
  return true;
}

async function appendMessage(userId, conversationId, message) {
  const store = loadStore();
  const conv = store.conversations[conversationId];
  if (!conv || conv.userId !== userId) return null;
  const entry = {
    id: crypto.randomUUID(),
    role: message.role === 'model' ? 'model' : 'user',
    text: String(message.text || ''),
    attachments: Array.isArray(message.attachments)
      ? message.attachments.map((a) => ({
          name: String(a.name || 'file').slice(0, 120),
          mimeType: String(a.mimeType || 'application/octet-stream'),
          size: Number(a.size || 0),
          isImage: Boolean(a.isImage),
        }))
      : [],
    modelMode: message.modelMode || conv.modelMode || 'flash',
    createdAt: Date.now(),
  };
  conv.messages.push(entry);
  conv.updatedAt = Date.now();
  await persistStore();
  return entry;
}

async function truncateMessagesFrom(userId, conversationId, messageId) {
  const store = loadStore();
  const conv = store.conversations[conversationId];
  if (!conv || conv.userId !== userId) return null;
  const idx = conv.messages.findIndex((m) => m.id === messageId);
  if (idx === -1) return null;
  conv.messages = conv.messages.slice(0, idx);
  conv.updatedAt = Date.now();
  await persistStore();
  return conv;
}

module.exports = {
  loadStore,
  upsertUser,
  getUserById,
  createSession,
  getSessionUser,
  deleteSession,
  listConversations,
  getConversation,
  createConversation,
  updateConversation,
  deleteConversation,
  appendMessage,
  truncateMessagesFrom,
};
