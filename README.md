# ✨ Gemini — بصناعة L

تطبيق دردشة ذكاء اصطناعي متكامل (Full-Stack) باسم **Gemini** ومخترعه وصانعه **L**، مبني بـ **Node.js + Express** مع واجهة عربية حديثة تدعم **RTL** (ومفتاح تبديل للإنجليزية)، **الوضع الداكن والفاتح**، **البث المباشر (SSE Streaming)**، **دعم الصور والملفات (Multimodal)**، و**تسجيل الدخول الحقيقي عبر Google OAuth 2.0**.

> 🔒 **ملاحظة أمنية مهمة:** يتم تخزين مفتاح `GEMINI_API_KEY` في الخادم فقط كـ **مفتاح واحد مشترك** لجميع المستخدمين عبر ملف `.env`. لا يوجد أي حقل لإدخال مفتاح API في الواجهة أو عبر API، ولا يُحفظ أي مفتاح سري داخل الكود المصدري.

---

## المزايا الرئيسية

- **هوية وعلامة مخصصة:** اسم النموذج هو **Gemini**، وتؤكد تعليمات النظام (System Instruction) أنه مخترع ومصنوع بواسطة **L**.
- **واجهة احترافية متجاوبة:** تصميم مستوحى من Google Gemini مع شعار SVG مخصص (`public/logo.svg`)، وقائمة جانبية قابلة للطي مع البحث، المحادثات المثبتة، إعادة التسمية، والحذف.
- **بث فوري للردود (SSE Streaming):** عبر مكتبة `@google/genai` الرسمية مع زر لإيقاف التوليد.
- **التبديل بين الوضعين:** `Gemini Flash` (سريع ومتوازن) و `Gemini Pro` (تحليل عميق وبرمجة متقدمة) باستخدام نفس مفتاح الخادم.
- **إدخال متعدد الوسائط:** إرفاق الصور (`PNG`, `JPG`, `WEBP`, `GIF`)، ملفات `PDF`، والنصوص والأكواد.
- **تجربة محادثة متكاملة:** عرض Markdown غني وتلوين الأكواد مع زر نسخ بضغطة واحدة، تعديل الرسالة وإعادة التوليد، نسخ الرد، قراءة صوتية (Text-to-Speech)، وإدخال صوتي (Voice-to-Text).
- **مصادقة حقيقية عبر Google:** التحقق من رمز ID Token على الخادم باستخدام `google-auth-library` وجلسات محمية بملفات تعريف ارتباط (Cookies) من نوع `HttpOnly` وموقّعة رقمياً، مع حفظ سجل المحادثات محلياً لكل مستخدم في `data/store.json`.

---

## هيكل المشروع

```text
gemini-by-l/
├── server.js          # خادم Express + التحقق من Google OAuth + بث Gemini SSE
├── src/
│   └── store.js       # تخزين آمن ومستمر للمستخدمين والجلسات والمحادثات (JSON ذري)
├── public/
│   ├── index.html     # الواجهة الرئيسية (عربي RTL افتراضياً + تبديل للإنجليزية)
│   ├── styles.css     # تنسيقات الوضع الداكن والفاتح المتجاوبة
│   ├── app.js         # منطق الواجهة، Google Sign-In، SSE، الصوت والمرفقات
│   └── logo.svg       # شعار Gemini بصناعة L + Favicon
├── .env.example       # قالب متغيرات البيئة (بدون أسرار)
├── .gitignore         # يمنع رفع .env و node_modules و data/ إلى GitHub
├── Dockerfile         # جاهز للنشر عبر الحاويات
├── package.json       # التبعيات وأوامر التشغيل
└── README.md          # هذا الدليل
```

---

## 1. التشغيل محلياً (Local Setup)

### المتطلبات
- **Node.js** بإصدار `18.18.0` أو أحدث.
- مفتاح **Gemini API Key** من [Google AI Studio](https://aistudio.google.com/apikey).
- معرّف عميل **Google OAuth Client ID** (الخطوة التالية).

### الخطوات
1. فك الضغط عن المشروع وادخل إلى المجلد:
   ```bash
   cd gemini-by-l
   ```
2. ثبّت الحزم:
   ```bash
   npm install
   ```
3. انسخ ملف `.env.example` إلى `.env`:
   ```bash
   cp .env.example .env
   ```
   (على Windows PowerShell يمكنك استخدام `copy .env.example .env`)
4. ولّد سرّاً عشوائياً طويلاً للجلسات (`SESSION_SECRET`):
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
5. افتح ملف `.env` واملأ القيم الحقيقية:
   ```env
   PORT=3000
   NODE_ENV=development
   GEMINI_API_KEY=ضع_مفتاح_جيمناي_هنا
   GOOGLE_CLIENT_ID=ضع_معرف_عميل_قوقل_هنا.apps.googleusercontent.com
   SESSION_SECRET=ضع_القيمة_العشوائية_هنا
   ```
6. شغّل الخادم:
   ```bash
   npm start
   ```
   أو في وضع التطوير مع إعادة التشغيل التلقائي:
   ```bash
   npm run dev
   ```
7. افتح المتصفح على: `http://localhost:3000`

---

## 2. إنشاء Google OAuth Client ID

1. ادخل إلى [Google Cloud Console](https://console.cloud.google.com/).
2. أنشئ مشروعاً جديداً أو اختر مشروعك الحالي.
3. من القائمة الجانبية، انتقل إلى **APIs & Services → OAuth consent screen**:
   - اختر **External** ثم املأ اسم التطبيق (**Gemini**) وبريدك الإلكتروني واحفظ.
   - إذا كان التطبيق في وضع **Testing**، أضف بريدك الإلكتروني وبريد المستخدمين المسموح لهم ضمن **Test users**.
4. انتقل إلى **APIs & Services → Credentials**:
   - اضغط **Create Credentials → OAuth client ID**.
   - اختر **Application type: Web application**.
   - أضف في قسم **Authorized JavaScript origins**:
     - للتجربة المحلية: `http://localhost:3000` (وأيضاً `http://127.0.0.1:3000` إذا استخدمته).
     - بعد النشر: رابط موقعك الكامل مثل `https://your-app.onrender.com` (بدون `/` في النهاية).
   - اضغط **Create** وانسخ **Client ID** وضعه في `GOOGLE_CLIENT_ID` داخل `.env`.

> 💡 إذا لم تقم بضبط `GOOGLE_CLIENT_ID` بعد، ستعرض الواجهة رسالة إعداد واضحة بدلاً من الانهيار.

---

## 3. رفع المشروع إلى GitHub بأمان (دون تسريب `.env`)

1. أنشئ مستودعاً جديداً على [GitHub](https://github.com/new) (يفضّل أن يكون فارغاً بدون README).
2. داخل مجلد المشروع، تأكد من أن ملف `.env` غير مُدرج في التتبع (بفضل `.gitignore`):
   ```bash
   git init
   git status
   ```
   تأكد أنه لا يظهر `.env` ولا `node_modules/` ولا `data/` في قائمة الملفات.
3. نفّذ الرفع:
   ```bash
   git add .
   git commit -m "Initial commit: Gemini by L"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

> ⚠️ **تحذير أمني:** إذا كنت قد شاركت صورة أو نصاً يحتوي على مفتاح API الخاص بك في أي مكان عام، يُنصح بتدويره (حذفه وإنشاء مفتاح جديد) فوراً من [Google AI Studio](https://aistudio.google.com/apikey).

---

## 4. النشر على استضافة Node.js (Render / Railway / Fly.io)

> ℹ️ **لماذا لا يكفي GitHub Pages؟** لأن GitHub Pages يستضيف ملفات ثابتة (HTML/CSS/JS) فقط ولا يشغّل خادماً خلفياً، مما يعني أنه لا يمكنه إخفاء مفتاح `GEMINI_API_KEY` أو التحقق من جلسات Google OAuth بأمان.

### أ) النشر على Render
1. ادخل إلى [Render](https://render.com/) واختر **New → Web Service**.
2. اربط مستودع GitHub الخاص بك.
3. اضبط الإعدادات:
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. من قسم **Environment Variables** أضف:
   - `NODE_ENV` = `production`
   - `TRUST_PROXY` = `true`
   - `GEMINI_API_KEY` = مفتاحك السري
   - `GOOGLE_CLIENT_ID` = معرّف عميل Google
   - `SESSION_SECRET` = سلسلة عشوائية طويلة
5. بعد النشر، انسخ رابط HTTPS الذي يعطيك إياه Render وأضفه إلى **Authorized JavaScript origins** في Google Cloud Console.

### ب) النشر على Railway
1. ادخل إلى [Railway](https://railway.app/) واختر **New Project → Deploy from GitHub Repo**.
2. أضف نفس متغيرات البيئة المذكورة أعلاه (`NODE_ENV`, `TRUST_PROXY`, `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `SESSION_SECRET`).
3. سيقوم Railway باكتشاف `package.json` وتشغيل `npm start` تلقائياً (أو استخدام `Dockerfile`).
4. أضف رابط HTTPS النهائي في **Authorized JavaScript origins** في Google Cloud Console.

### ج) النشر على Fly.io
1. ثبّت `flyctl` وسجّل الدخول: `fly auth login`.
2. داخل مجلد المشروع نفّذ:
   ```bash
   fly launch
   ```
   سيستخدم التطبيق ملف `Dockerfile` تلقائياً.
3. أضف الأسرار بأمان:
   ```bash
   fly secrets set GEMINI_API_KEY="YOUR_KEY" GOOGLE_CLIENT_ID="YOUR_CLIENT_ID" SESSION_SECRET="YOUR_SECRET" TRUST_PROXY="true"
   ```
4. نفّذ النشر: `fly deploy` ثم أضف رابط التطبيق إلى **Authorized JavaScript origins**.

> 📌 **ملاحظة حول تخزين المحادثات على السحابة:** يحفظ التطبيق البيانات افتراضياً في `data/store.json`. على منصات الحاويات المؤقتة، لإبقاء المحادثات محفوظة عبر إعادة النشر يمكنك ربط قرص تخزين دائم (Persistent Disk / Volume) على المسار `/app/data`.

---

## التحقق السريع من سلامة الكود

```bash
npm run check
```
يفحص الأمر صياغة كل من `server.js` و `src/store.js` و `public/app.js`.

---

صُنع بحب وإتقان — **Gemini بصناعة L** ✨
