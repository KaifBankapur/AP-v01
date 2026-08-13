<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="شعار Autopilot">
    </picture>
  </a>
</p>
<p align="center">وكيل برمجة بالذكاء الاصطناعي مفتوح المصدر.</p>
<p align="center">
  <a href="https://autopilot.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/autopilot-ai"><img alt="npm" src="https://img.shields.io/npm/v/autopilot-ai?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/autopilot/actions/workflows/publish.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/autopilot/publish.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![Autopilot Terminal UI](screenshot-uk.png)](https://autopilot.ai)

---

### واجهة الطرفية

الواجهة الأساسية لـ Autopilot هي واجهة الطرفية (TUI)، ويتم تشغيلها بتشغيل `autopilot` بدون وسائط.

- **الشريط الجانبي للجلسات** — ابدأ محادثات جديدة، وبدّل بين الجلسات، وأعد تسميتها، أو ثبّتها، أو احذفها
- **تدفق المهام** — تابع رسائل الدردشة وخطوات الوكيل (أوامر bash وتعديلات الملفات والفروق) في الوقت الفعلي
- **محرف الأوامر** — اكتب الأوامر مع أوامر الشرطة المائلة والإشارات بـ @
- **الوكلاء** — بدّل بين وكلاء `build` و`plan` و`ask` و`debug` و`multitask` بمفتاح `Tab`
- **أوضاع التنفيذ** — شغّل `/modes` للتبديل بين **Standard** و**Build** و**Plan**
- **اختصارات لوحة المفاتيح** — `Ctrl+X` هو المفتاح الرئيسي؛ اضغط عليه ثم اختصاراً مثل `n` (جلسة جديدة) أو `l` (قائمة الجلسات) أو `t` (السمات)؛ يعرض `Ctrl+P` جميع الأوامر

### التثبيت

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# مديري الحزم
npm i -g autopilot-ai@latest        # او bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS و Linux (موصى به، دائما محدث)
brew install autopilot              # macOS و Linux (صيغة brew الرسمية، تحديث اقل)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # اي نظام
nix run nixpkgs#autopilot           # او github:anomalyco/autopilot لاحدث فرع dev
```

> [!TIP]
> احذف الاصدارات الاقدم من 0.1.x قبل التثبيت.

### تطبيق سطح المكتب (BETA)

يتوفر Autopilot ايضا كتطبيق سطح مكتب. قم بالتنزيل مباشرة من [صفحة الاصدارات](https://github.com/anomalyco/autopilot/releases) او من [autopilot.ai/download](https://autopilot.ai/download).

| المنصة                | التنزيل                             |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb` او `.rpm` او AppImage        |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### مجلد التثبيت

يحترم سكربت التثبيت ترتيب الاولوية التالي لمسار التثبيت:

1. `$AUTOPILOT_INSTALL_DIR` - مجلد تثبيت مخصص
2. `$XDG_BIN_DIR` - مسار متوافق مع مواصفات XDG Base Directory
3. `$HOME/bin` - مجلد الثنائيات القياسي للمستخدم (ان وجد او امكن انشاؤه)
4. `$HOME/.autopilot/bin` - المسار الافتراضي الاحتياطي

```bash
# امثلة
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents

يتضمن Autopilot خمسة وكلاء (Agents) مدمجين يمكنك التبديل بينهم باستخدام زر `Tab`.

- **build** - الافتراضي، وكيل بصلاحيات كاملة لاعمال التطوير
- **plan** - وكيل للقراءة فقط للتحليل واستكشاف الكود
  - يرفض تعديل الملفات افتراضيا
  - يطلب الاذن قبل تشغيل اوامر bash
  - مثالي لاستكشاف قواعد كود غير مألوفة او لتخطيط التغييرات
- **ask** - يجيب عن الأسئلة المتعلقة بقاعدة الكود ومفاهيم البرمجيات. لا يعدّل الملفات أبدًا ولا يشغّل أوامر تغيّر الحالة أبدًا.
- **debug** - يشخّص الأعطال بقراءة الكود وتشغيل البناء (builds) والاختبارات (tests). لا يعدّل الملفات أبدًا؛ ويسلّم خطة إصلاح ملموسة إلى **build**.
- **multitask** - ينسّق الطلبات الكبيرة بتقسيمها إلى مسارات عمل مستقلة، وتنفيذها بالتوازي، ودمج النتائج.

بالاضافة الى ذلك يوجد وكيل فرعي **general** للبحث المعقد والمهام متعددة الخطوات.
يستخدم داخليا ويمكن استدعاؤه بكتابة `@general` في الرسائل.

تعرف على المزيد حول [agents](https://autopilot.ai/docs/agents).

### التوثيق

لمزيد من المعلومات حول كيفية ضبط Autopilot، [**راجع التوثيق**](https://autopilot.ai/docs).

### المساهمة

اذا كنت مهتما بالمساهمة في Autopilot، يرجى قراءة [contributing docs](./CONTRIBUTING.md) قبل ارسال pull request.

### البناء فوق Autopilot

اذا كنت تعمل على مشروع مرتبط بـ Autopilot ويستخدم "autopilot" كجزء من اسمه (مثل "autopilot-dashboard" او "autopilot-mobile")، يرجى اضافة ملاحظة في README توضح انه ليس مبنيا بواسطة فريق Autopilot ولا يرتبط بنا بأي شكل.

---

**انضم الى مجتمعنا** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
