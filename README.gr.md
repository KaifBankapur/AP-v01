<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Ο πράκτορας τεχνητής νοημοσύνης ανοικτού κώδικα για προγραμματισμό.</p>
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

### Διεπαφή τερματικού

Η κύρια διεπαφή του Autopilot είναι η διεπαφή τερματικού (TUI), η οποία ξεκινά εκτελώντας το `autopilot` χωρίς ορίσματα.

- **Πλευρική γραμμή συνεδριών** — ξεκινήστε νέες συνομιλίες, εναλλάξτε μεταξύ συνεδριών, μετονομάστε, καρφιτσώστε ή διαγράψτε
- **Ροή εργασιών** — παρακολουθήστε μηνύματα συνομιλίας και βήματα του πράκτορα (εντολές bash, επεξεργασίες αρχείων, diff) σε πραγματικό χρόνο
- **Σύνθεση προτροπών** — γράψτε προτροπές με εντολές κάθετης και @αναφορές
- **Πράκτορες** — εναλλάξτε μεταξύ των πρακτόρων `build`, `plan`, `ask`, `debug` και `multitask` με το πλήκτρο `Tab`
- **Τρόποι εκτέλεσης** — εκτελέστε το `/modes` για εναλλαγή μεταξύ **Standard**, **Build** και **Plan**
- **Συντομεύσεις πληκτρολογίου** — το `Ctrl+X` είναι το πλήκτρο-ηγέτης· πιέστε το και στη συνέχεια μια συντόμευση όπως `n` (νέα συνεδρία), `l` (λίστα συνεδριών) ή `t` (θέματα)· το `Ctrl+P` εμφανίζει όλες τις εντολές

### Εγκατάσταση

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Διαχειριστές πακέτων
npm i -g autopilot-ai@latest        # ή bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS και Linux (προτείνεται, πάντα ενημερωμένο)
brew install autopilot              # macOS και Linux (επίσημος τύπος brew, λιγότερο συχνές ενημερώσεις)
sudo pacman -S autopilot            # Arch Linux (Σταθερό)
paru -S autopilot-bin               # Arch Linux (Τελευταία έκδοση από AUR)
mise use -g autopilot               # Οποιοδήποτε λειτουργικό σύστημα
nix run nixpkgs#autopilot           # ή github:anomalyco/autopilot με βάση την πιο πρόσφατη αλλαγή από το dev branch
```

> [!TIP]
> Αφαίρεσε παλαιότερες εκδόσεις από τη 0.1.x πριν από την εγκατάσταση.

### Εφαρμογή Desktop (BETA)

Το Autopilot είναι επίσης διαθέσιμο ως εφαρμογή. Κατέβασε το απευθείας από τη [σελίδα εκδόσεων](https://github.com/anomalyco/autopilot/releases) ή το [autopilot.ai/download](https://autopilot.ai/download).

| Πλατφόρμα             | Λήψη                                |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, ή AppImage          |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Κατάλογος Εγκατάστασης

Το script εγκατάστασης τηρεί την ακόλουθη σειρά προτεραιότητας για τη διαδρομή εγκατάστασης:

1. `$AUTOPILOT_INSTALL_DIR` - Προσαρμοσμένος κατάλογος εγκατάστασης
2. `$XDG_BIN_DIR` - Διαδρομή συμβατή με τις προδιαγραφές XDG Base Directory
3. `$HOME/bin` - Τυπικός κατάλογος εκτελέσιμων αρχείων χρήστη (εάν υπάρχει ή μπορεί να δημιουργηθεί)
4. `$HOME/.autopilot/bin` - Προεπιλεγμένη εφεδρική διαδρομή

```bash
# Παραδείγματα
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Πράκτορες

Το Autopilot περιλαμβάνει πέντε ενσωματωμένους πράκτορες μεταξύ των οποίων μπορείτε να εναλλάσσεστε με το πλήκτρο `Tab`.

- **build** - Προεπιλεγμένος πράκτορας με πλήρη πρόσβαση για εργασία πάνω σε κώδικα
- **plan** - Πράκτορας μόνο ανάγνωσης για ανάλυση και εξερεύνηση κώδικα
  - Αρνείται την επεξεργασία αρχείων από προεπιλογή
  - Ζητά άδεια πριν εκτελέσει εντολές bash
  - Ιδανικός για εξερεύνηση άγνωστων αρχείων πηγαίου κώδικα ή σχεδιασμό αλλαγών
- **ask** - Απαντά σε ερωτήσεις σχετικά με τη βάση κώδικα και έννοιες λογισμικού. Δεν επεξεργάζεται ποτέ αρχεία και δεν εκτελεί ποτέ εντολές που αλλάζουν την κατάσταση.
- **debug** - Διαγιγνώσκει αποτυχίες διαβάζοντας τον κώδικα και εκτελώντας builds και tests. Δεν επεξεργάζεται ποτέ αρχεία· παραδίδει ένα συγκεκριμένο σχέδιο επιδιόρθωσης στον **build**.
- **multitask** - Συντονίζει μεγάλα αιτήματα αναλύοντάς τα σε ανεξάρτητες ροές εργασίας, εκτελώντας τα παράλληλα και ενσωματώνοντας τα αποτελέσματα.

Περιλαμβάνεται επίσης ένας **general** υποπράκτορας για σύνθετες αναζητήσεις και πολυβηματικές διεργασίες.
Χρησιμοποιείται εσωτερικά και μπορεί να κληθεί χρησιμοποιώντας `@general` στα μηνύματα.

Μάθετε περισσότερα για τους [πράκτορες](https://autopilot.ai/docs/agents).

### Οδηγός Χρήσης

Για περισσότερες πληροφορίες σχετικά με τη ρύθμιση του Autopilot, [**πλοηγήσου στον οδηγό χρήσης μας**](https://autopilot.ai/docs).

### Συνεισφορά

Εάν ενδιαφέρεσαι να συνεισφέρεις στο Autopilot, διαβάστε τα [οδηγό χρήσης συνεισφοράς](./CONTRIBUTING.md) πριν υποβάλεις ένα pull request.

### Δημιουργία πάνω στο Autopilot

Εάν εργάζεσαι σε ένα έργο σχετικό με το Autopilot και χρησιμοποιείτε το "autopilot" ως μέρος του ονόματός του, για παράδειγμα "autopilot-dashboard" ή "autopilot-mobile", πρόσθεσε μια σημείωση στο README σας για να διευκρινίσεις ότι δεν είναι κατασκευασμένο από την ομάδα του Autopilot και δεν έχει καμία σχέση με εμάς.

---

**Γίνε μέλος της κοινότητάς μας** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
