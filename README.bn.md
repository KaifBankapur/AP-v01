<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">ওপেন সোর্স এআই কোডিং এজেন্ট।</p>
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

### টার্মিনাল ইন্টারফেস

Autopilot-এর প্রাথমিক ইন্টারফেস হল টার্মিনাল ইন্টারফেস (TUI), যা আর্গুমেন্ট ছাড়া `autopilot` চালালে শুরু হয়।

- **সেশন সাইডবার** — নতুন চ্যাট শুরু করুন, সেশনগুলির মধ্যে স্যুইচ করুন, নাম পরিবর্তন, পিন বা মুছুন
- **টাস্ক স্ট্রিম** — চ্যাট বার্তা এবং এজেন্টের ধাপ (bash কমান্ড, ফাইল এডিট, diff) রিয়েল-টাইমে অনুসরণ করুন
- **প্রম্পট কম্পোজার** — স্ল্যাশ কমান্ড এবং @মেনশন সহ প্রম্পট লিখুন
- **এজেন্ট** — `Tab` কী দিয়ে `build`, `plan`, `ask`, `debug` এবং `multitask` এজেন্টের মধ্যে স্যুইচ করুন
- **এক্সিকিউশন মোড** — **Standard**, **Build** এবং **Plan**-এর মধ্যে স্যুইচ করতে `/modes` চালান
- **কীবাইন্ড** — `Ctrl+X` হল লিডার কী; এরপর `n` (নতুন সেশন), `l` (সেশন তালিকা) বা `t` (থিম) এর মতো শর্টকাট চাপুন; `Ctrl+P` সব কমান্ড তালিকাভুক্ত করে

### ইনস্টলেশন (Installation)

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Package managers
npm i -g autopilot-ai@latest        # or bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS and Linux (recommended, always up to date)
brew install autopilot              # macOS and Linux (official brew formula, updated less)
sudo pacman -S autopilot            # Arch Linux (Stable)
paru -S autopilot-bin               # Arch Linux (Latest from AUR)
mise use -g autopilot               # Any OS
nix run nixpkgs#autopilot           # or github:anomalyco/autopilot for latest dev branch
```

> [!TIP]
> ইনস্টল করার আগে ০.১.x এর চেয়ে পুরোনো ভার্সনগুলো মুছে ফেলুন।

### ডেস্কটপ অ্যাপ (BETA)

Autopilot ডেস্কটপ অ্যাপ্লিকেশন হিসেবেও উপলব্ধ। সরাসরি [রিলিজ পেজ](https://github.com/anomalyco/autopilot/releases) অথবা [autopilot.ai/download](https://autopilot.ai/download) থেকে ডাউনলোড করুন।

| প্ল্যাটফর্ম           | ডাউনলোড                             |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, or `.AppImage`      |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### ইনস্টলেশন ডিরেক্টরি (Installation Directory)

ইনস্টল স্ক্রিপ্টটি ইনস্টলেশন পাতের জন্য নিম্নলিখিত অগ্রাধিকার ক্রম মেনে চলে:

1. `$AUTOPILOT_INSTALL_DIR` - কাস্টম ইনস্টলেশন ডিরেক্টরি
2. `$XDG_BIN_DIR` - XDG বেস ডিরেক্টরি স্পেসিফিকেশন সমর্থিত পাথ
3. `$HOME/bin` - সাধারণ ব্যবহারকারী বাইনারি ডিরেক্টরি (যদি বিদ্যমান থাকে বা তৈরি করা যায়)
4. `$HOME/.autopilot/bin` - ডিফল্ট ফলব্যাক

```bash
# উদাহরণ
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### এজেন্টস (Agents)

Autopilot এ পাঁচটি বিল্ট-ইন এজেন্ট রয়েছে যা আপনি `Tab` কি(key) দিয়ে পরিবর্তন করতে পারবেন।

- **build** - ডিফল্ট, ডেভেলপমেন্টের কাজের জন্য সম্পূর্ণ অ্যাক্সেসযুক্ত এজেন্ট
- **plan** - বিশ্লেষণ এবং কোড এক্সপ্লোরেশনের জন্য রিড-ওনলি এজেন্ট
  - ডিফল্টভাবে ফাইল এডিট করতে দেয় না
  - ব্যাশ কমান্ড চালানোর আগে অনুমতি চায়
  - অপরিচিত কোডবেস এক্সপ্লোর করা বা পরিবর্তনের পরিকল্পনা করার জন্য আদর্শ
- **ask** - কোডবেস এবং সফটওয়্যার ধারণা সম্পর্কে প্রশ্নের উত্তর দেয়। কখনো ফাইল এডিট করে না এবং কখনো স্টেট পরিবর্তনকারী কমান্ড চালায় না।
- **debug** - কোড পড়ে এবং বিল্ড ও টেস্ট চালিয়ে ব্যর্থতা নির্ণয় করে। কখনো ফাইল এডিট করে না; একটি সুনির্দিষ্ট ফিক্স প্ল্যান **build**-কে হস্তান্তর করে।
- **multitask** - বড় রিকোয়েস্টগুলোকে স্বাধীন ওয়ার্কস্ট্রিমে ভাগ করে, সেগুলো সমান্তরালে চালিয়ে এবং ফলাফল একীভূত করে অর্কেস্ট্রেট করে।

এছাড়াও জটিল অনুসন্ধান এবং মাল্টিস্টেপ টাস্কের জন্য একটি **general** সাবএজেন্ট অন্তর্ভুক্ত রয়েছে।
এটি অভ্যন্তরীণভাবে ব্যবহৃত হয় এবং মেসেজে `@general` লিখে ব্যবহার করা যেতে পারে।

এজেন্টদের সম্পর্কে আরও জানুন: [docs](https://autopilot.ai/docs/agents)।

### ডকুমেন্টেশন (Documentation)

কিভাবে Autopilot কনফিগার করবেন সে সম্পর্কে আরও তথ্যের জন্য, [**আমাদের ডকস দেখুন**](https://autopilot.ai/docs)।

### অবদান (Contributing)

আপনি যদি Autopilot এ অবদান রাখতে চান, অনুগ্রহ করে একটি পুল রিকোয়েস্ট সাবমিট করার আগে আমাদের [কন্ট্রিবিউটিং ডকস](./CONTRIBUTING.md) পড়ে নিন।

### Autopilot এর উপর বিল্ডিং (Building on Autopilot)

আপনি যদি এমন প্রজেক্টে কাজ করেন যা Autopilot এর সাথে সম্পর্কিত এবং প্রজেক্টের নামের অংশ হিসেবে "autopilot" ব্যবহার করেন, উদাহরণস্বরূপ "autopilot-dashboard" বা "autopilot-mobile", তবে দয়া করে আপনার README তে একটি নোট যোগ করে স্পষ্ট করুন যে এই প্রজেক্টটি Autopilot দল দ্বারা তৈরি হয়নি এবং আমাদের সাথে এর কোনো সরাসরি সম্পর্ক নেই।

---

**আমাদের কমিউনিটিতে যুক্ত হোন** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
