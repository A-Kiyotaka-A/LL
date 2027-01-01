(() => {
  'use strict';

  // ---------------- Translations (Arabic-first + English toggle) ----------------
  const I18N = {
    ar: {
      createdBy: 'بصناعة L',
      newChat: 'محادثة جديدة',
      searchPlaceholder: 'ابحث في المحادثات...',
      pinned: 'مثبتة',
      recent: 'الأخيرة',
      noChats: 'لا توجد محادثات بعد',
      lightMode: 'فاتح',
      darkMode: 'داكن',
      fastBadge: 'سريع',
      proBadge: 'احترافي',
      flashDesc: 'سريع ومتوازن للمهام اليومية',
      proDesc: 'تحليل عميق وبرمجة متقدمة',
      welcomeHello: 'مرحباً، أنا',
      welcomeSub: 'مساعدك الذكي متعدد الوسائط — مخترعه وصانعه <strong>L</strong>. كيف أستطيع مساعدتك اليوم؟',
      sug1: 'اشرح الحوسبة الكمومية بمثال بسيط',
      sug2: 'اكتب دالة JavaScript لفحص كلمة المرور',
      sug3: 'صياغة بريد إلكتروني احترافي',
      sug4: 'تعرّف على Gemini وصانعه L',
      promptPlaceholder: 'اسأل Gemini أي شيء...',
      editingMsg: 'جاري تعديل الرسالة — سيتم إعادة توليد الإجابة',
      cancel: 'إلغاء',
      save: 'حفظ',
      disclaimer: 'Gemini (بصناعة L) قد يرتكب أخطاء أحياناً؛ يُنصح بالتحقق من المعلومات المهمة.',
      authDesc: 'سجّل دخولك باستخدام حساب Google الخاص بك لبدء المحادثة وحفظ سجل محادثاتك بأمان.',
      authSetupTitle: 'إعداد تسجيل الدخول عبر Google مطلوب',
      authSetupBody:
        'لم يتم ضبط <code>GOOGLE_CLIENT_ID</code> في ملف <code>.env</code> على الخادم بعد. راجع ملف <code>README.md</code> لإضافته وإعادة تشغيل الخادم.',
      renameTitle: 'إعادة تسمية المحادثة',
      copy: 'نسخ',
      copied: 'تم النسخ',
      regenerate: 'إعادة توليد',
      edit: 'تعديل',
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      pin: 'تثبيت',
      unpin: 'إلغاء التثبيت',
      rename: 'تسمية',
      delete: 'حذف',
      confirmDelete: 'هل تريد حذف هذه المحادثة نهائياً؟',
      maxFiles: 'الحد الأقصى 5 ملفات لكل رسالة.',
      missingKeyBanner:
        'تنبيه إعداد الخادم: لم يتم ضبط GEMINI_API_KEY في ملف .env بعد. لن تعمل المحادثة حتى يتم إضافته على الخادم.',
      missingAuthBanner:
        'تنبيه إعداد الخادم: لم يتم ضبط GOOGLE_CLIENT_ID في ملف .env بعد. يرجى مراجعة README.md.',
      micUnsupported: 'المتصفح الحالي لا يدعم الإدخال الصوتي.',
      ttsUnsupported: 'المتصفح الحالي لا يدعم قراءة النص صوتياً.',
      streamError: 'تعذر إكمال الرد. يرجى المحاولة مجدداً.',
      toggleLangText: 'EN',
      authLangText: 'English',
    },
    en: {
      createdBy: 'Created by L',
      newChat: 'New chat',
      searchPlaceholder: 'Search chats...',
      pinned: 'Pinned',
      recent: 'Recent',
      noChats: 'No conversations yet',
      lightMode: 'Light',
      darkMode: 'Dark',
      fastBadge: 'Fast',
      proBadge: 'Pro',
      flashDesc: 'Fast & balanced for everyday tasks',
      proDesc: 'Deep reasoning & complex coding',
      welcomeHello: 'Hello, I am',
      welcomeSub:
        'Your multimodal AI assistant — invented and created by <strong>L</strong>. How can I help you today?',
      sug1: 'Explain quantum computing simply',
      sug2: 'Write a JS password strength checker',
      sug3: 'Draft a professional meeting email',
      sug4: 'Meet Gemini & creator L',
      promptPlaceholder: 'Ask Gemini anything...',
      editingMsg: 'Editing prompt — response will be regenerated',
      cancel: 'Cancel',
      save: 'Save',
      disclaimer: 'Gemini (created by L) can make mistakes; please verify important information.',
      authDesc: 'Sign in with your Google account to start chatting and securely save your history.',
      authSetupTitle: 'Google Sign-In setup required',
      authSetupBody:
        '<code>GOOGLE_CLIENT_ID</code> is not set in the server <code>.env</code> file yet. Check <code>README.md</code> to configure it and restart.',
      renameTitle: 'Rename conversation',
      copy: 'Copy',
      copied: 'Copied',
      regenerate: 'Regenerate',
      edit: 'Edit',
      speak: 'Listen',
      stopSpeak: 'Stop',
      pin: 'Pin',
      unpin: 'Unpin',
      rename: 'Rename',
      delete: 'Delete',
      confirmDelete: 'Delete this conversation permanently?',
      maxFiles: 'Maximum 5 files per message.',
      missingKeyBanner:
        'Server setup notice: GEMINI_API_KEY is not set in .env yet. Chat requires configuring it server-side.',
      missingAuthBanner:
        'Server setup notice: GOOGLE_CLIENT_ID is not set in .env yet. Check README.md.',
      micUnsupported: 'Voice input is not supported in this browser.',
      ttsUnsupported: 'Text-to-speech is not supported in this browser.',
      streamError: 'Could not complete the response. Please try again.',
      toggleLangText: 'عربي',
      authLangText: 'العربية',
    },
  };

  // ---------------- State ----------------
  const state = {
    lang: localStorage.getItem('gemini_l_lang') === 'en' ? 'en' : 'ar',
    theme: localStorage.getItem('gemini_l_theme') === 'light' ? 'light' : 'dark',
    modelMode: localStorage.getItem('gemini_l_model') === 'pro' ? 'pro' : 'flash',
    config: null,
    user: null,
    conversations: [],
    activeConversationId: null,
    activeMessages: [],
    pendingFiles: [],
    editMessageId: null,
    isStreaming: false,
    abortController: null,
    renameTargetId: null,
    recognition: null,
    isRecording: false,
    speakingBtn: null,
  };

  // ---------------- DOM ----------------
  const el = {
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    btnCollapseSidebar: document.getElementById('btn-collapse-sidebar'),
    btnOpenSidebar: document.getElementById('btn-open-sidebar'),
    btnNewChat: document.getElementById('btn-new-chat'),
    searchInput: document.getElementById('search-input'),
    pinnedSection: document.getElementById('pinned-section'),
    pinnedList: document.getElementById('pinned-list'),
    recentList: document.getElementById('recent-list'),
    emptyHistory: document.getElementById('empty-history'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    btnLang: document.getElementById('btn-lang'),
    langLabel: document.getElementById('lang-label'),
    userCard: document.getElementById('user-card'),
    userAvatar: document.getElementById('user-avatar'),
    userName: document.getElementById('user-name'),
    userEmail: document.getElementById('user-email'),
    btnLogout: document.getElementById('btn-logout'),
    btnModelTrigger: document.getElementById('btn-model-trigger'),
    currentModelLabel: document.getElementById('current-model-label'),
    modelMenu: document.getElementById('model-menu'),
    setupBanner: document.getElementById('setup-banner'),
    setupBannerText: document.getElementById('setup-banner-text'),
    chatContainer: document.getElementById('chat-container'),
    welcomeScreen: document.getElementById('welcome-screen'),
    messagesList: document.getElementById('messages-list'),
    editIndicator: document.getElementById('edit-indicator'),
    btnCancelEdit: document.getElementById('btn-cancel-edit'),
    attachmentsPreview: document.getElementById('attachments-preview'),
    chatForm: document.getElementById('chat-form'),
    fileInput: document.getElementById('file-input'),
    btnAttach: document.getElementById('btn-attach'),
    promptInput: document.getElementById('prompt-input'),
    btnMic: document.getElementById('btn-mic'),
    btnSend: document.getElementById('btn-send'),
    btnStop: document.getElementById('btn-stop'),
    authOverlay: document.getElementById('auth-overlay'),
    googleSignInContainer: document.getElementById('google-signin-container'),
    authNotConfigured: document.getElementById('auth-not-configured'),
    authError: document.getElementById('auth-error'),
    authLangToggle: document.getElementById('auth-lang-toggle'),
    authLangLabel: document.getElementById('auth-lang-label'),
    renameModal: document.getElementById('rename-modal'),
    renameInput: document.getElementById('rename-input'),
    btnRenameCancel: document.getElementById('btn-rename-cancel'),
    btnRenameSave: document.getElementById('btn-rename-save'),
    toast: document.getElementById('toast'),
    hljsTheme: document.getElementById('hljs-theme'),
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key;
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('gemini_l_theme', state.theme);
    if (state.theme === 'dark') {
      el.themeIcon.textContent = '☀️';
      el.themeLabel.textContent = t('lightMode');
      el.hljsTheme.href =
        'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.10.0/styles/github-dark.min.css';
    } else {
      el.themeIcon.textContent = '🌙';
      el.themeLabel.textContent = t('darkMode');
      el.hljsTheme.href =
        'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.10.0/styles/github.min.css';
    }
  }

  function applyLanguage() {
    const isAr = state.lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = isAr ? 'Gemini — بصناعة L' : 'Gemini — Created by L';
    localStorage.setItem('gemini_l_lang', state.lang);

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key === 'welcomeSub' || key === 'authSetupBody') {
        node.innerHTML = t(key);
      } else {
        node.textContent = t(key);
      }
    });

    el.searchInput.placeholder = t('searchPlaceholder');
    el.promptInput.placeholder = t('promptPlaceholder');
    el.langLabel.textContent = t('toggleLangText');
    el.authLangLabel.textContent = t('authLangText');
    applyTheme();
    updateModelUI();
    updateSetupBanner();
    renderConversations();
    renderMessages();
  }

  function updateModelUI() {
    const isPro = state.modelMode === 'pro';
    el.currentModelLabel.textContent = isPro ? 'Gemini Pro' : 'Gemini Flash';
    document.querySelectorAll('.model-option').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.modelMode);
    });
  }

  function updateSetupBanner() {
    if (!state.config) return;
    if (!state.config.geminiConfigured) {
      el.setupBannerText.textContent = t('missingKeyBanner');
      el.setupBanner.classList.remove('hidden');
    } else if (!state.config.authConfigured) {
      el.setupBannerText.textContent = t('missingAuthBanner');
      el.setupBanner.classList.remove('hidden');
    } else {
      el.setupBanner.classList.add('hidden');
    }
  }

  // ---------------- Markdown Rendering (Safe with DOMPurify) ----------------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMarkdown(text) {
    const raw = String(text || '');
    if (!window.marked || !window.DOMPurify) {
      return escapeHtml(raw).replace(/\n/g, '<br>');
    }
    const html = window.marked.parse(raw, { gfm: true, breaks: true });
    return window.DOMPurify.sanitize(html, {
      ADD_ATTR: ['target', 'rel'],
    });
  }

  function enhanceCodeBlocks(container) {
    container.querySelectorAll('pre code').forEach((codeEl) => {
      const pre = codeEl.parentElement;
      if (!pre || pre.parentElement?.classList.contains('code-block-wrap')) return;

      if (window.hljs) {
        try {
          window.hljs.highlightElement(codeEl);
        } catch {
          // ignore unknown language
        }
      }

      const langClass = [...codeEl.classList].find((c) => c.startsWith('language-'));
      const langName = langClass ? langClass.replace('language-', '') : 'code';

      const wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';

      const header = document.createElement('div');
      header.className = 'code-block-header';

      const label = document.createElement('span');
      label.textContent = langName;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-code-btn';
      copyBtn.textContent = t('copy');
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(codeEl.textContent || '');
          copyBtn.textContent = t('copied');
          setTimeout(() => {
            copyBtn.textContent = t('copy');
          }, 1600);
        } catch {
          showToast('Copy failed');
        }
      });

      header.appendChild(label);
      header.appendChild(copyBtn);
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(header);
      wrap.appendChild(pre);
    });

    container.querySelectorAll('a').forEach((a) => {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
  }

  // ---------------- Sidebar Helpers ----------------
  function isMobile() {
    return window.innerWidth <= 820;
  }

  function setSidebarOpen(open) {
    if (open) {
      el.sidebar.classList.remove('collapsed');
      if (isMobile()) el.sidebarBackdrop.classList.remove('hidden');
    } else {
      el.sidebar.classList.add('collapsed');
      el.sidebarBackdrop.classList.add('hidden');
    }
  }

  // ---------------- Auth & Google Sign-In ----------------
  async function initApp() {
    applyLanguage();
    if (isMobile()) setSidebarOpen(false);

    try {
      const cfgRes = await fetch('/api/config');
      state.config = await cfgRes.json();
      updateSetupBanner();
    } catch (err) {
      console.error('Failed to fetch config:', err);
    }

    try {
      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const data = await meRes.json();
        if (data.user) {
          onAuthenticated(data.user);
          return;
        }
      }
    } catch {
      // ignore
    }

    showAuthOverlay();
  }

  function showAuthOverlay() {
    el.authOverlay.classList.remove('hidden');
    el.authError.classList.add('hidden');

    if (!state.config || !state.config.authConfigured || !state.config.googleClientId) {
      el.googleSignInContainer.innerHTML = '';
      el.authNotConfigured.classList.remove('hidden');
      return;
    }

    el.authNotConfigured.classList.add('hidden');
    mountGoogleSignInButton();
  }

  function mountGoogleSignInButton(attempt = 0) {
    if (!state.config?.googleClientId) return;
    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      if (attempt < 25) {
        setTimeout(() => mountGoogleSignInButton(attempt + 1), 200);
      }
      return;
    }

    window.google.accounts.id.initialize({
      client_id: state.config.googleClientId,
      callback: handleGoogleCredential,
      auto_select: false,
    });

    el.googleSignInContainer.innerHTML = '';
    window.google.accounts.id.renderButton(el.googleSignInContainer, {
      theme: state.theme === 'dark' ? 'filled_black' : 'outline',
      size: 'large',
      shape: 'pill',
      text: 'signin_with',
      width: 280,
      locale: state.lang === 'ar' ? 'ar' : 'en',
    });
  }

  async function handleGoogleCredential(response) {
    el.authError.classList.add('hidden');
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });
      const data = await res.json();
      if (!res.ok) {
        el.authError.textContent = data.error || 'Sign-in failed.';
        el.authError.classList.remove('hidden');
        return;
      }
      onAuthenticated(data.user);
    } catch (err) {
      el.authError.textContent = err.message || 'Network error during sign-in.';
      el.authError.classList.remove('hidden');
    }
  }

  function onAuthenticated(user) {
    state.user = user;
    el.authOverlay.classList.add('hidden');
    el.userCard.classList.remove('hidden');
    el.userName.textContent = user.name || 'User';
    el.userEmail.textContent = user.email || '';
    if (user.picture) {
      el.userAvatar.src = user.picture;
      el.userAvatar.alt = user.name || '';
    } else {
      el.userAvatar.src = '/logo.svg';
    }
    loadConversations();
  }

  async function handleLogout() {
    stopSpeech();
    await fetch('/api/auth/logout', { method: 'POST' });
    state.user = null;
    state.conversations = [];
    state.activeConversationId = null;
    state.activeMessages = [];
    el.userCard.classList.add('hidden');
    renderConversations();
    renderMessages();
    showAuthOverlay();
  }

  // ---------------- Conversations CRUD ----------------
  async function loadConversations(query = '') {
    if (!state.user) return;
    try {
      const url = query
        ? `/api/conversations?q=${encodeURIComponent(query)}`
        : '/api/conversations';
      const res = await fetch(url);
      if (res.status === 401) {
        showAuthOverlay();
        return;
      }
      const data = await res.json();
      state.conversations = Array.isArray(data.conversations) ? data.conversations : [];
      renderConversations();
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }

  function renderConversations() {
    el.pinnedList.innerHTML = '';
    el.recentList.innerHTML = '';

    const pinned = state.conversations.filter((c) => c.pinned);
    const recent = state.conversations.filter((c) => !c.pinned);

    el.pinnedSection.classList.toggle('hidden', pinned.length === 0);
    el.emptyHistory.classList.toggle('hidden', state.conversations.length > 0);

    pinned.forEach((c) => el.pinnedList.appendChild(createConvItem(c)));
    recent.forEach((c) => el.recentList.appendChild(createConvItem(c)));
  }

  function createConvItem(conv) {
    const item = document.createElement('div');
    item.className = 'conv-item' + (conv.id === state.activeConversationId ? ' active' : '');
    item.addEventListener('click', () => openConversation(conv.id));

    if (conv.pinned) {
      const pin = document.createElement('span');
      pin.className = 'conv-pin-badge';
      pin.textContent = '📌';
      item.appendChild(pin);
    }

    const title = document.createElement('div');
    title.className = 'conv-item-title';
    title.textContent = conv.title || (state.lang === 'ar' ? 'محادثة جديدة' : 'New chat');
    item.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'conv-actions';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'conv-action-btn';
    pinBtn.title = conv.pinned ? t('unpin') : t('pin');
    pinBtn.textContent = conv.pinned ? '📍' : '📌';
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePin(conv);
    });

    const renBtn = document.createElement('button');
    renBtn.type = 'button';
    renBtn.className = 'conv-action-btn';
    renBtn.title = t('rename');
    renBtn.textContent = '✏️';
    renBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openRenameModal(conv);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'conv-action-btn delete';
    delBtn.title = t('delete');
    delBtn.textContent = '🗑️';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeConversation(conv.id);
    });

    actions.appendChild(pinBtn);
    actions.appendChild(renBtn);
    actions.appendChild(delBtn);
    item.appendChild(actions);

    return item;
  }

  async function openConversation(id) {
    if (state.isStreaming) stopStreaming();
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const data = await res.json();
      const conv = data.conversation;
      state.activeConversationId = conv.id;
      state.activeMessages = conv.messages || [];
      if (conv.modelMode === 'pro' || conv.modelMode === 'flash') {
        state.modelMode = conv.modelMode;
        updateModelUI();
      }
      cancelEditMode();
      renderConversations();
      renderMessages();
      scrollToBottom();
      if (isMobile()) setSidebarOpen(false);
    } catch (err) {
      console.error('Failed to open conversation:', err);
    }
  }

  function startNewChat() {
    if (state.isStreaming) stopStreaming();
    stopSpeech();
    state.activeConversationId = null;
    state.activeMessages = [];
    cancelEditMode();
    clearAttachments();
    renderConversations();
    renderMessages();
    el.promptInput.focus();
    if (isMobile()) setSidebarOpen(false);
  }

  async function togglePin(conv) {
    const res = await fetch(`/api/conversations/${encodeURIComponent(conv.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pinned: !conv.pinned }),
    });
    if (res.ok) {
      await loadConversations(el.searchInput.value);
    }
  }

  function openRenameModal(conv) {
    state.renameTargetId = conv.id;
    el.renameInput.value = conv.title || '';
    el.renameModal.classList.remove('hidden');
    el.renameInput.focus();
    el.renameInput.select();
  }

  async function saveRename() {
    const id = state.renameTargetId;
    const title = el.renameInput.value.trim();
    if (!id || !title) {
      el.renameModal.classList.add('hidden');
      return;
    }
    const res = await fetch(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    el.renameModal.classList.add('hidden');
    if (res.ok) {
      await loadConversations(el.searchInput.value);
    }
  }

  async function removeConversation(id) {
    if (!window.confirm(t('confirmDelete'))) return;
    const res = await fetch(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      if (state.activeConversationId === id) {
        startNewChat();
      }
      await loadConversations(el.searchInput.value);
    }
  }

  // ---------------- Messages Rendering ----------------
  function renderMessages() {
    if (!state.activeMessages.length) {
      el.welcomeScreen.classList.remove('hidden');
      el.messagesList.classList.add('hidden');
      el.messagesList.innerHTML = '';
      return;
    }

    el.welcomeScreen.classList.add('hidden');
    el.messagesList.classList.remove('hidden');
    el.messagesList.innerHTML = '';

    state.activeMessages.forEach((msg, idx) => {
      const isLast = idx === state.activeMessages.length - 1;
      el.messagesList.appendChild(createMessageElement(msg, isLast));
    });
  }

  function createMessageElement(msg, isLast = false) {
    const row = document.createElement('div');
    row.className = `message-row ${msg.role}`;
    if (msg.id) row.dataset.id = msg.id;

    const avatar = document.createElement('img');
    avatar.className = `msg-avatar ${msg.role === 'model' ? 'model-avatar' : ''}`;
    avatar.src =
      msg.role === 'model' ? '/logo.svg' : state.user?.picture || '/logo.svg';
    avatar.alt = msg.role === 'model' ? 'Gemini' : state.user?.name || 'User';
    avatar.referrerPolicy = 'no-referrer';
    row.appendChild(avatar);

    const body = document.createElement('div');
    body.className = 'msg-body';

    if (msg.attachments && msg.attachments.length > 0) {
      const attRow = document.createElement('div');
      attRow.className = 'msg-attachments';
      msg.attachments.forEach((att) => {
        const pill = document.createElement('span');
        pill.className = 'att-pill';
        pill.textContent = `${att.isImage ? '🖼️' : '📎'} ${att.name}`;
        attRow.appendChild(pill);
      });
      body.appendChild(attRow);
    }

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble' + (msg.role === 'model' ? ' markdown-body' : '');

    if (msg.role === 'model') {
      if (msg.loading) {
        bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
      } else {
        bubble.innerHTML = renderMarkdown(msg.text);
        enhanceCodeBlocks(bubble);
      }
    } else {
      bubble.textContent = msg.text;
    }

    body.appendChild(bubble);

    if (!msg.loading) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';

      // Copy
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'msg-action-btn';
      copyBtn.textContent = `📋 ${t('copy')}`;
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msg.text || '');
          copyBtn.textContent = `✓ ${t('copied')}`;
          setTimeout(() => {
            copyBtn.textContent = `📋 ${t('copy')}`;
          }, 1500);
        } catch {
          showToast('Copy failed');
        }
      });
      actions.appendChild(copyBtn);

      if (msg.role === 'user' && msg.id) {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'msg-action-btn';
        editBtn.textContent = `✏️ ${t('edit')}`;
        editBtn.addEventListener('click', () => enterEditMode(msg));
        actions.appendChild(editBtn);
      }

      if (msg.role === 'model') {
        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'msg-action-btn';
        speakBtn.textContent = `🔊 ${t('speak')}`;
        speakBtn.addEventListener('click', () => toggleSpeak(msg.text, speakBtn));
        actions.appendChild(speakBtn);

        if (isLast && !state.isStreaming && state.activeConversationId) {
          const regenBtn = document.createElement('button');
          regenBtn.type = 'button';
          regenBtn.className = 'msg-action-btn';
          regenBtn.textContent = `↻ ${t('regenerate')}`;
          regenBtn.addEventListener('click', regenerateLastResponse);
          actions.appendChild(regenBtn);
        }
      }

      body.appendChild(actions);
    }

    row.appendChild(body);
    return row;
  }

  function scrollToBottom() {
    el.chatContainer.scrollTop = el.chatContainer.scrollHeight;
  }

  // ---------------- Edit Mode ----------------
  function enterEditMode(msg) {
    state.editMessageId = msg.id;
    el.promptInput.value = msg.text || '';
    autoGrowTextarea();
    el.editIndicator.classList.remove('hidden');
    el.promptInput.focus();
  }

  function cancelEditMode() {
    state.editMessageId = null;
    el.editIndicator.classList.add('hidden');
  }

  // ---------------- Attachments ----------------
  function renderAttachmentsPreview() {
    el.attachmentsPreview.innerHTML = '';
    if (!state.pendingFiles.length) {
      el.attachmentsPreview.classList.add('hidden');
      return;
    }
    el.attachmentsPreview.classList.remove('hidden');

    state.pendingFiles.forEach((file, idx) => {
      const chip = document.createElement('div');
      chip.className = 'preview-chip';

      if (file.type.startsWith('image/')) {
        const thumb = document.createElement('img');
        thumb.className = 'preview-thumb';
        thumb.src = URL.createObjectURL(file);
        thumb.alt = file.name;
        chip.appendChild(thumb);
      } else {
        const icon = document.createElement('span');
        icon.textContent = '📄';
        chip.appendChild(icon);
      }

      const name = document.createElement('span');
      name.textContent = file.name.length > 26 ? `${file.name.slice(0, 23)}…` : file.name;
      chip.appendChild(name);

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'preview-remove';
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        state.pendingFiles.splice(idx, 1);
        renderAttachmentsPreview();
      });
      chip.appendChild(rm);

      el.attachmentsPreview.appendChild(chip);
    });
  }

  function clearAttachments() {
    state.pendingFiles = [];
    el.fileInput.value = '';
    renderAttachmentsPreview();
  }

  // ---------------- Streaming Chat ----------------
  function setStreamingUI(streaming) {
    state.isStreaming = streaming;
    el.btnSend.classList.toggle('hidden', streaming);
    el.btnStop.classList.toggle('hidden', !streaming);
    el.btnSend.disabled = streaming;
  }

  function stopStreaming() {
    if (state.abortController) {
      state.abortController.abort();
      state.abortController = null;
    }
    setStreamingUI(false);
  }

  async function sendChatRequest({ message, files = [], editMessageId = null, regenerate = false }) {
    if (state.isStreaming || !state.user) return;
    stopSpeech();

    const formData = new FormData();
    formData.append('message', message || '');
    if (state.activeConversationId) {
      formData.append('conversationId', state.activeConversationId);
    }
    formData.append('modelMode', state.modelMode);
    formData.append('lang', state.lang);
    if (editMessageId) formData.append('editMessageId', editMessageId);
    if (regenerate) formData.append('regenerate', 'true');
    files.forEach((f) => formData.append('files', f));

    // Optimistically update UI messages
    if (regenerate) {
      const last = state.activeMessages[state.activeMessages.length - 1];
      if (last && last.role === 'model') state.activeMessages.pop();
    } else {
      if (editMessageId) {
        const idx = state.activeMessages.findIndex((m) => m.id === editMessageId);
        if (idx !== -1) state.activeMessages = state.activeMessages.slice(0, idx);
      }
      state.activeMessages.push({
        id: 'temp-user-' + Date.now(),
        role: 'user',
        text: message,
        attachments: files.map((f) => ({
          name: f.name,
          isImage: f.type.startsWith('image/'),
        })),
      });
    }

    const assistantDraft = {
      id: 'temp-model-' + Date.now(),
      role: 'model',
      text: '',
      loading: true,
    };
    state.activeMessages.push(assistantDraft);
    renderMessages();
    scrollToBottom();

    const draftBubble = el.messagesList.lastElementChild?.querySelector('.msg-bubble');

    const controller = new AbortController();
    state.abortController = controller;
    setStreamingUI(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      if (res.status === 401) {
        showAuthOverlay();
        return;
      }

      if (!res.ok || !res.body) {
        throw new Error(t('streamError'));
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentEvent = 'message';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trimEnd();
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            let data;
            try {
              data = JSON.parse(payloadStr);
            } catch {
              continue;
            }

            if (currentEvent === 'meta') {
              if (data.conversationId) {
                state.activeConversationId = data.conversationId;
              }
              if (data.userMessageId && !regenerate) {
                const userMsg = state.activeMessages[state.activeMessages.length - 2];
                if (userMsg && userMsg.role === 'user') userMsg.id = data.userMessageId;
              }
            } else if (currentEvent === 'chunk') {
              assistantDraft.loading = false;
              assistantDraft.text += data.text || '';
              if (draftBubble) {
                draftBubble.innerHTML = renderMarkdown(assistantDraft.text);
                enhanceCodeBlocks(draftBubble);
                scrollToBottom();
              }
            } else if (currentEvent === 'done') {
              assistantDraft.loading = false;
              assistantDraft.id = data.assistantMessageId || assistantDraft.id;
            } else if (currentEvent === 'error') {
              assistantDraft.loading = false;
              assistantDraft.text = `⚠️ ${data.message || t('streamError')}`;
              showToast(data.message || t('streamError'));
            }
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        assistantDraft.loading = false;
        if (!assistantDraft.text) state.activeMessages.pop();
      } else {
        assistantDraft.loading = false;
        assistantDraft.text = `⚠️ ${err.message || t('streamError')}`;
      }
    } finally {
      state.abortController = null;
      setStreamingUI(false);
      renderMessages();
      scrollToBottom();
      await loadConversations(el.searchInput.value);
    }
  }

  function regenerateLastResponse() {
    sendChatRequest({ message: '', regenerate: true });
  }

  // ---------------- Text-to-Speech (Web Speech API) ----------------
  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (state.speakingBtn) {
      state.speakingBtn.classList.remove('speaking');
      state.speakingBtn.textContent = `🔊 ${t('speak')}`;
      state.speakingBtn = null;
    }
  }

  function toggleSpeak(text, btn) {
    if (!('speechSynthesis' in window)) {
      showToast(t('ttsUnsupported'));
      return;
    }
    if (state.speakingBtn === btn) {
      stopSpeech();
      return;
    }
    stopSpeech();

    const plain = String(text || '').replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>~]/g, '');
    const utter = new SpeechSynthesisUtterance(plain);
    const hasArabic = /[\u0600-\u06FF]/.test(plain);
    utter.lang = hasArabic ? 'ar-SA' : 'en-US';
    utter.rate = 1.0;

    state.speakingBtn = btn;
    btn.classList.add('speaking');
    btn.textContent = `⏹️ ${t('stopSpeak')}`;

    utter.onend = stopSpeech;
    utter.onerror = stopSpeech;
    window.speechSynthesis.speak(utter);
  }

  // ---------------- Voice Input (SpeechRecognition) ----------------
  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast(t('micUnsupported'));
      return;
    }
    if (state.isRecording && state.recognition) {
      state.recognition.stop();
      return;
    }

    const recognition = new SR();
    recognition.lang = state.lang === 'ar' ? 'ar-SA' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    const baseText = el.promptInput.value ? el.promptInput.value + ' ' : '';

    recognition.onstart = () => {
      state.isRecording = true;
      el.btnMic.classList.add('recording');
    };
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      el.promptInput.value = baseText + transcript;
      autoGrowTextarea();
    };
    recognition.onend = () => {
      state.isRecording = false;
      el.btnMic.classList.remove('recording');
    };
    recognition.onerror = () => {
      state.isRecording = false;
      el.btnMic.classList.remove('recording');
    };

    state.recognition = recognition;
    recognition.start();
  }

  // ---------------- Textarea Auto-Grow ----------------
  function autoGrowTextarea() {
    el.promptInput.style.height = 'auto';
    el.promptInput.style.height = Math.min(el.promptInput.scrollHeight, 180) + 'px';
  }

  // ---------------- Event Bindings ----------------
  el.btnCollapseSidebar.addEventListener('click', () => setSidebarOpen(false));
  el.btnOpenSidebar.addEventListener('click', () =>
    setSidebarOpen(el.sidebar.classList.contains('collapsed'))
  );
  el.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
  el.btnNewChat.addEventListener('click', startNewChat);

  let searchTimer = null;
  el.searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadConversations(el.searchInput.value), 180);
  });

  el.btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    if (!el.authOverlay.classList.contains('hidden')) mountGoogleSignInButton();
  });

  function switchLanguage() {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    applyLanguage();
    if (!el.authOverlay.classList.contains('hidden')) mountGoogleSignInButton();
  }
  el.btnLang.addEventListener('click', switchLanguage);
  el.authLangToggle.addEventListener('click', switchLanguage);

  el.btnLogout.addEventListener('click', handleLogout);

  el.btnModelTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    el.modelMenu.classList.toggle('hidden');
  });
  document.addEventListener('click', () => el.modelMenu.classList.add('hidden'));
  el.modelMenu.querySelectorAll('.model-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modelMode = btn.dataset.mode === 'pro' ? 'pro' : 'flash';
      localStorage.setItem('gemini_l_model', state.modelMode);
      updateModelUI();
      el.modelMenu.classList.add('hidden');
    });
  });

  document.querySelectorAll('.suggestion-card').forEach((card) => {
    card.addEventListener('click', () => {
      const prompt =
        state.lang === 'ar' ? card.dataset.promptAr : card.dataset.promptEn;
      sendChatRequest({ message: prompt });
    });
  });

  el.btnAttach.addEventListener('click', () => el.fileInput.click());
  el.fileInput.addEventListener('change', () => {
    const incoming = Array.from(el.fileInput.files || []);
    if (state.pendingFiles.length + incoming.length > 5) {
      showToast(t('maxFiles'));
    }
    state.pendingFiles = [...state.pendingFiles, ...incoming].slice(0, 5);
    el.fileInput.value = '';
    renderAttachmentsPreview();
  });

  el.promptInput.addEventListener('input', autoGrowTextarea);
  el.promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      el.chatForm.requestSubmit();
    }
  });

  el.btnCancelEdit.addEventListener('click', () => {
    cancelEditMode();
    el.promptInput.value = '';
    autoGrowTextarea();
  });

  el.btnMic.addEventListener('click', toggleMic);
  el.btnStop.addEventListener('click', stopStreaming);

  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = el.promptInput.value.trim();
    const files = [...state.pendingFiles];
    if (!message && files.length === 0) return;

    const editId = state.editMessageId;
    el.promptInput.value = '';
    autoGrowTextarea();
    clearAttachments();
    cancelEditMode();

    sendChatRequest({ message, files, editMessageId: editId });
  });

  el.btnRenameCancel.addEventListener('click', () => el.renameModal.classList.add('hidden'));
  el.btnRenameSave.addEventListener('click', saveRename);
  el.renameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveRename();
    if (e.key === 'Escape') el.renameModal.classList.add('hidden');
  });

  initApp();
})();
