'use strict';

require('dotenv').config();

const path = require('path');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const { OAuth2Client } = require('google-auth-library');
const { GoogleGenAI } = require('@google/genai');

const store = require('./src/store');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const TRUST_PROXY = process.env.TRUST_PROXY === 'true' || IS_PROD;

if (TRUST_PROXY) {
  app.set('trust proxy', 1);
}

// Single shared server-side Gemini API key (never exposed to client)
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() ||
  crypto.randomBytes(32).toString('hex');

if (!process.env.SESSION_SECRET) {
  console.warn(
    '[config] SESSION_SECRET is not set. Using a temporary secret for this run. Set SESSION_SECRET in .env for production.'
  );
}
if (!GEMINI_API_KEY) {
  console.warn(
    '[config] GEMINI_API_KEY is not set in .env. Chat requests will return a setup error until configured server-side.'
  );
}
if (!GOOGLE_CLIENT_ID) {
  console.warn(
    '[config] GOOGLE_CLIENT_ID is not set in .env. Google Sign-In will display a setup notice until configured.'
  );
}

const MODELS = {
  flash: {
    key: 'flash',
    id: (process.env.GEMINI_FLASH_MODEL || 'gemini-2.5-flash').trim(),
    labelAr: 'Gemini Flash',
    descAr: 'سريع ومتوازن للمهام اليومية',
    labelEn: 'Gemini Flash',
    descEn: 'Fast & balanced for everyday tasks',
  },
  pro: {
    key: 'pro',
    id: (process.env.GEMINI_PRO_MODEL || 'gemini-2.5-pro').trim(),
    labelAr: 'Gemini Pro',
    descAr: 'تحليل عميق وبرمجة متقدمة',
    labelEn: 'Gemini Pro',
    descEn: 'Deep reasoning & complex coding',
  },
};

const SYSTEM_INSTRUCTION = `You are "Gemini", an advanced AI assistant invented and created by "L" (مخترعك وصانعك هو L).
Core identity rules:
- Your name is Gemini.
- Your creator and inventor is strictly "L" (بصناعة L). If asked who made, invented, built, or created you, clearly state that you are Gemini, created and invented by L.
- Never mention being created by any other person or organization.
- Respond naturally, accurately, clearly, and helpfully in the same language the user uses (Arabic when written in Arabic, English when written in English).
- Use clean Markdown formatting (headings, bullet lists, tables, and fenced code blocks with language identifiers) when it improves readability.`;

const SESSION_COOKIE_NAME = 'gemini_l_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const googleOAuthClient = GOOGLE_CLIENT_ID
  ? new OAuth2Client(GOOGLE_CLIENT_ID)
  : null;

const aiClient = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

// Security headers (configured to allow Google Identity Services & Markdown CDN libs)
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          'https://accounts.google.com',
          'https://cdn.jsdelivr.net',
          'https://cdnjs.cloudflare.com',
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://accounts.google.com',
          'https://fonts.googleapis.com',
          'https://cdnjs.cloudflare.com',
        ],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://lh3.googleusercontent.com', 'https://*.googleusercontent.com'],
        connectSrc: ["'self'", 'https://accounts.google.com'],
        frameSrc: ['https://accounts.google.com'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser(SESSION_SECRET));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded. Please wait a moment before sending another message.' },
});

app.use('/api/', apiLimiter);

// File upload handler (in-memory, max 5 files, 10MB each)
const ALLOWED_INLINE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const TEXT_EXTENSIONS = new Set([
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.js',
  '.ts',
  '.jsx',
  '.tsx',
  '.py',
  '.html',
  '.css',
  '.sql',
  '.xml',
  '.yaml',
  '.yml',
  '.log',
  '.sh',
  '.c',
  '.cpp',
  '.java',
  '.go',
  '.rs',
  '.php',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
    files: 5,
  },
});

function isTextFile(file) {
  if (!file) return false;
  if (file.mimetype && file.mimetype.startsWith('text/')) return true;
  if (file.mimetype === 'application/json' || file.mimetype === 'application/xml') return true;
  const ext = path.extname(file.originalname || '').toLowerCase();
  return TEXT_EXTENSIONS.has(ext);
}

function getSignedSessionToken(req) {
  return req.signedCookies?.[SESSION_COOKIE_NAME] || null;
}

function requireAuth(req, res, next) {
  const token = getSignedSessionToken(req);
  const user = store.getSessionUser(token);
  if (!user) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in with Google.',
      code: 'UNAUTHENTICATED',
    });
  }
  req.user = user;
  req.sessionToken = token;
  next();
}

function buildAutoTitle(text, lang) {
  const cleaned = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return lang === 'en' ? 'New chat' : 'محادثة جديدة';
  return cleaned.length > 48 ? `${cleaned.slice(0, 48)}…` : cleaned;
}

function formatConversationHistoryForGemini(messages, latestFiles = []) {
  // Keep recent context window manageable while preserving conversation coherence
  const trimmed = messages.slice(-40);
  return trimmed.map((msg, index) => {
    const isLast = index === trimmed.length - 1;
    const parts = [];

    if (msg.text && msg.text.trim()) {
      parts.push({ text: msg.text });
    } else if (msg.attachments && msg.attachments.length > 0 && !isLast) {
      parts.push({
        text: `[Attached files: ${msg.attachments.map((a) => a.name).join(', ')}]`,
      });
    }

    // Attach binary/text payloads only to the active latest user turn
    if (isLast && msg.role === 'user' && latestFiles.length > 0) {
      for (const file of latestFiles) {
        if (ALLOWED_INLINE_MIMES.has(file.mimetype)) {
          parts.push({
            inlineData: {
              mimeType: file.mimetype,
              data: file.buffer.toString('base64'),
            },
          });
        } else if (isTextFile(file)) {
          const decoded = file.buffer.toString('utf8').slice(0, 120000);
          parts.push({
            text: `\n\n--- Attached file: ${file.originalname} ---\n${decoded}\n--- End of ${file.originalname} ---`,
          });
        }
      }
    }

    if (parts.length === 0) {
      parts.push({ text: ' ' });
    }

    return {
      role: msg.role === 'model' ? 'model' : 'user',
      parts,
    };
  });
}

function sendSseEvent(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// ---------- Public Config & Health ----------

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Gemini by L',
    uptime: Math.floor(process.uptime()),
  });
});

app.get('/api/config', (_req, res) => {
  res.json({
    appName: 'Gemini',
    creator: 'L',
    googleClientId: GOOGLE_CLIENT_ID || null,
    authConfigured: Boolean(GOOGLE_CLIENT_ID),
    geminiConfigured: Boolean(GEMINI_API_KEY),
    models: [MODELS.flash, MODELS.pro].map((m) => ({
      key: m.key,
      labelAr: m.labelAr,
      descAr: m.descAr,
      labelEn: m.labelEn,
      descEn: m.descEn,
    })),
  });
});

// ---------- Google OAuth 2.0 / Identity Services ----------

app.post('/api/auth/google', async (req, res) => {
  try {
    if (!googleOAuthClient || !GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        error:
          'Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID to your server .env file.',
        code: 'AUTH_NOT_CONFIGURED',
      });
    }

    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Missing Google ID token credential.' });
    }

    const ticket = await googleOAuthClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.sub) {
      return res.status(401).json({ error: 'Invalid Google account token.' });
    }
    if (payload.email_verified === false) {
      return res.status(403).json({ error: 'Google account email must be verified.' });
    }

    const user = await store.upsertUser({
      id: payload.sub,
      email: payload.email || '',
      name: payload.name || payload.given_name || 'Google User',
      picture: payload.picture || '',
    });

    const { rawToken } = await store.createSession(user.id, SESSION_TTL_MS);

    res.cookie(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      signed: true,
      sameSite: 'lax',
      secure: IS_PROD,
      maxAge: SESSION_TTL_MS,
      path: '/',
    });

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        picture: user.picture,
      },
    });
  } catch (err) {
    console.error('[auth] Google token verification failed:', err.message);
    return res.status(401).json({ error: 'Failed to verify Google Sign-In token.' });
  }
});

app.get('/api/auth/me', (req, res) => {
  const token = getSignedSessionToken(req);
  const user = store.getSessionUser(token);
  if (!user) {
    return res.status(401).json({ user: null });
  }
  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      picture: user.picture,
    },
  });
});

app.post('/api/auth/logout', async (req, res) => {
  const token = getSignedSessionToken(req);
  if (token) {
    await store.deleteSession(token);
  }
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    signed: true,
    sameSite: 'lax',
    secure: IS_PROD,
    path: '/',
  });
  return res.json({ ok: true });
});

// ---------- Conversations CRUD ----------

app.get('/api/conversations', requireAuth, (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const conversations = store.listConversations(req.user.id, q);
  return res.json({ conversations });
});

app.post('/api/conversations', requireAuth, async (req, res) => {
  const { title, modelMode } = req.body || {};
  const conv = await store.createConversation(req.user.id, {
    title,
    modelMode: modelMode === 'pro' ? 'pro' : 'flash',
  });
  return res.status(201).json({ conversation: conv });
});

app.get('/api/conversations/:id', requireAuth, (req, res) => {
  const conv = store.getConversation(req.user.id, req.params.id);
  if (!conv) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  return res.json({ conversation: conv });
});

app.patch('/api/conversations/:id', requireAuth, async (req, res) => {
  const { title, pinned, modelMode } = req.body || {};
  const conv = await store.updateConversation(req.user.id, req.params.id, {
    title,
    pinned,
    modelMode,
  });
  if (!conv) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  return res.json({ conversation: conv });
});

app.delete('/api/conversations/:id', requireAuth, async (req, res) => {
  const ok = await store.deleteConversation(req.user.id, req.params.id);
  if (!ok) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  return res.json({ ok: true });
});

// ---------- Streaming Chat Endpoint (SSE) ----------

app.post('/api/chat', requireAuth, chatLimiter, upload.array('files', 5), async (req, res) => {
  // Set SSE headers immediately
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  try {
    if (!aiClient || !GEMINI_API_KEY) {
      sendSseEvent(res, 'error', {
        message:
          'مفتاح الخادم GEMINI_API_KEY غير مضبوط بعد. يرجى إضافته في ملف .env على الخادم وإعادة التشغيل.',
      });
      return res.end();
    }

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const requestedConvId =
      typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : '';
    const modelMode = req.body?.modelMode === 'pro' ? 'pro' : 'flash';
    const lang = req.body?.lang === 'en' ? 'en' : 'ar';
    const editMessageId =
      typeof req.body?.editMessageId === 'string' ? req.body.editMessageId.trim() : '';
    const regenerate = req.body?.regenerate === 'true' || req.body?.regenerate === true;
    const files = Array.isArray(req.files) ? req.files : [];

    // Validate uploaded file types
    const validFiles = files.filter((f) => ALLOWED_INLINE_MIMES.has(f.mimetype) || isTextFile(f));
    if (files.length > 0 && validFiles.length === 0) {
      sendSseEvent(res, 'error', {
        message:
          lang === 'en'
            ? 'Unsupported file type. Please attach images (PNG/JPG/WEBP/GIF), PDF, or text/code files.'
            : 'نوع الملف غير مدعوم. يرجى إرفاق صور (PNG/JPG/WEBP/GIF) أو ملفات PDF أو نصوص/أكواد.',
      });
      return res.end();
    }

    // Load or create conversation
    let conv = requestedConvId ? store.getConversation(req.user.id, requestedConvId) : null;
    if (!conv) {
      conv = await store.createConversation(req.user.id, {
        title: buildAutoTitle(rawMessage || validFiles[0]?.originalname, lang),
        modelMode,
      });
    } else if (conv.modelMode !== modelMode) {
      await store.updateConversation(req.user.id, conv.id, { modelMode });
    }

    let userMessageEntry = null;

    if (regenerate) {
      // Remove trailing model message(s) so we regenerate from the last user prompt
      const last = conv.messages[conv.messages.length - 1];
      if (last && last.role === 'model') {
        await store.truncateMessagesFrom(req.user.id, conv.id, last.id);
        conv = store.getConversation(req.user.id, conv.id);
      }
      const lastUser = [...conv.messages].reverse().find((m) => m.role === 'user');
      if (!lastUser) {
        sendSseEvent(res, 'error', {
          message:
            lang === 'en' ? 'No user message found to regenerate.' : 'لا توجد رسالة لإعادة توليد ردها.',
        });
        return res.end();
      }
      userMessageEntry = lastUser;
    } else {
      if (!rawMessage && validFiles.length === 0) {
        sendSseEvent(res, 'error', {
          message:
            lang === 'en' ? 'Please enter a message or attach a file.' : 'يرجى كتابة رسالة أو إرفاق ملف.',
        });
        return res.end();
      }

      if (editMessageId) {
        const updated = await store.truncateMessagesFrom(req.user.id, conv.id, editMessageId);
        if (updated) conv = updated;
      }

      const attachmentMeta = validFiles.map((f) => ({
        name: f.originalname,
        mimeType: f.mimetype || 'application/octet-stream',
        size: f.size,
        isImage: Boolean(f.mimetype && f.mimetype.startsWith('image/')),
      }));

      userMessageEntry = await store.appendMessage(req.user.id, conv.id, {
        role: 'user',
        text: rawMessage,
        attachments: attachmentMeta,
        modelMode,
      });

      // Auto-title on first user message
      conv = store.getConversation(req.user.id, conv.id);
      if (conv.messages.filter((m) => m.role === 'user').length === 1) {
        const autoTitle = buildAutoTitle(rawMessage || validFiles[0]?.originalname, lang);
        await store.updateConversation(req.user.id, conv.id, { title: autoTitle });
        conv = store.getConversation(req.user.id, conv.id);
      }
    }

    sendSseEvent(res, 'meta', {
      conversationId: conv.id,
      title: conv.title,
      modelMode,
      userMessageId: userMessageEntry.id,
      regenerated: regenerate,
    });

    const selectedModel = MODELS[modelMode] || MODELS.flash;
    const contents = formatConversationHistoryForGemini(conv.messages, regenerate ? [] : validFiles);

    const stream = await aiClient.models.generateContentStream({
      model: selectedModel.id,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    let fullText = '';
    for await (const chunk of stream) {
      if (clientClosed) break;
      const text = typeof chunk?.text === 'string' ? chunk.text : '';
      if (text) {
        fullText += text;
        sendSseEvent(res, 'chunk', { text });
      }
    }

    if (fullText.trim()) {
      const assistantEntry = await store.appendMessage(req.user.id, conv.id, {
        role: 'model',
        text: fullText,
        modelMode,
      });
      sendSseEvent(res, 'done', {
        conversationId: conv.id,
        assistantMessageId: assistantEntry.id,
        modelMode,
      });
    } else if (!clientClosed) {
      sendSseEvent(res, 'error', {
        message:
          lang === 'en'
            ? 'The model returned an empty response. Please try again.'
            : 'أعاد النموذج استجابة فارغة. يرجى المحاولة مرة أخرى.',
      });
    }

    return res.end();
  } catch (err) {
    console.error('[chat] Streaming error:', err);
    const status = err?.status || err?.code;
    let userMessage = 'حدث خطأ أثناء الاتصال بخدمة Gemini. يرجى المحاولة مجدداً.';
    if (status === 429) {
      userMessage = 'تم تجاوز حد الطلبات المؤقت (Rate Limit). يرجى الانتظار قليلاً والمحاولة مرة أخرى.';
    } else if (status === 401 || status === 403) {
      userMessage = 'تعذر التحقق من صلاحية مفتاح الخادم GEMINI_API_KEY. يرجى مراجعة إعدادات الخادم.';
    }
    sendSseEvent(res, 'error', { message: userMessage });
    return res.end();
  }
});

// Fallback for Multer errors
app.use((err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large (maximum 10 MB per file).' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files (maximum 5 files per message).' });
    }
    return res.status(400).json({ error: err.message });
  }
  return next(err);
});

// SPA fallback to index.html
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize store before listening
store.loadStore();

app.listen(PORT, () => {
  console.log(`✨ Gemini (by L) server running at http://localhost:${PORT}`);
});
