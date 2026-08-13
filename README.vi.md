<p align="center">
  <a href="https://autopilot.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="Autopilot logo">
    </picture>
  </a>
</p>
<p align="center">Trợ lý lập trình AI mã nguồn mở.</p>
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

### Giao diện terminal

Giao diện chính của Autopilot là giao diện terminal (TUI), được khởi chạy bằng cách chạy `autopilot` không có đối số.

- **Thanh bên phiên** — bắt đầu cuộc trò chuyện mới, chuyển đổi giữa các phiên, đổi tên, ghim hoặc xóa
- **Luồng tác vụ** — theo dõi tin nhắn trò chuyện và các bước của agent (lệnh bash, chỉnh sửa tệp, diff) theo thời gian thực
- **Trình soạn prompt** — viết prompt với lệnh gạch chéo và @đề cập
- **Agent** — chuyển đổi giữa các agent `build`, `plan`, `ask`, `debug` và `multitask` bằng phím `Tab`
- **Chế độ thực thi** — chạy `/modes` để chuyển giữa **Standard**, **Build** và **Plan**
- **Phím tắt** — `Ctrl+X` là phím lãnh đạo; nhấn nó rồi theo sau là phím tắt như `n` (phiên mới), `l` (danh sách phiên) hoặc `t` (chủ đề); `Ctrl+P` liệt kê tất cả lệnh

### Cài đặt

```bash
# YOLO
curl -fsSL https://autopilot.ai/install | bash

# Các trình quản lý gói (Package managers)
npm i -g autopilot-ai@latest        # hoặc bun/pnpm/yarn
scoop install autopilot             # Windows
choco install autopilot             # Windows
brew install anomalyco/tap/autopilot # macOS và Linux (khuyên dùng, luôn cập nhật)
brew install autopilot              # macOS và Linux (công thức brew chính thức, ít cập nhật hơn)
sudo pacman -S autopilot            # Arch Linux (Bản ổn định)
paru -S autopilot-bin               # Arch Linux (Bản mới nhất từ AUR)
mise use -g autopilot               # Mọi hệ điều hành
nix run nixpkgs#autopilot           # hoặc github:anomalyco/autopilot cho nhánh dev mới nhất
```

> [!TIP]
> Hãy xóa các phiên bản cũ hơn 0.1.x trước khi cài đặt.

### Ứng dụng Desktop (BETA)

Autopilot cũng có sẵn dưới dạng ứng dụng desktop. Tải trực tiếp từ [trang releases](https://github.com/anomalyco/autopilot/releases) hoặc [autopilot.ai/download](https://autopilot.ai/download).

| Nền tảng              | Tải xuống                           |
| --------------------- | ----------------------------------- |
| macOS (Apple Silicon) | `autopilot-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `autopilot-desktop-mac-x64.dmg`     |
| Windows               | `autopilot-desktop-windows-x64.exe` |
| Linux                 | `.deb`, `.rpm`, hoặc AppImage       |

```bash
# macOS (Homebrew)
brew install --cask autopilot-desktop
# Windows (Scoop)
scoop bucket add extras; scoop install extras/autopilot-desktop
```

#### Thư mục cài đặt

Tập lệnh cài đặt tuân theo thứ tự ưu tiên sau cho đường dẫn cài đặt:

1. `$AUTOPILOT_INSTALL_DIR` - Thư mục cài đặt tùy chỉnh
2. `$XDG_BIN_DIR` - Đường dẫn tuân thủ XDG Base Directory Specification
3. `$HOME/bin` - Thư mục nhị phân tiêu chuẩn của người dùng (nếu tồn tại hoặc có thể tạo)
4. `$HOME/.autopilot/bin` - Mặc định dự phòng

```bash
# Ví dụ
AUTOPILOT_INSTALL_DIR=/usr/local/bin curl -fsSL https://autopilot.ai/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://autopilot.ai/install | bash
```

### Agents (Đại diện)

Autopilot bao gồm năm agent được tích hợp sẵn mà bạn có thể chuyển đổi bằng phím `Tab`.

- **build** - Agent mặc định, có toàn quyền truy cập cho công việc lập trình
- **plan** - Agent chỉ đọc dùng để phân tích và khám phá mã nguồn
  - Mặc định từ chối việc chỉnh sửa tệp
  - Hỏi quyền trước khi chạy các lệnh bash
  - Lý tưởng để khám phá các codebase lạ hoặc lên kế hoạch thay đổi
- **ask** - Trả lời các câu hỏi về mã nguồn và các khái niệm phần mềm. Không bao giờ chỉnh sửa tệp và không bao giờ chạy các lệnh thay đổi trạng thái.
- **debug** - Chẩn đoán lỗi bằng cách đọc mã và chạy build cùng test. Không bao giờ chỉnh sửa tệp; đưa kế hoạch sửa lỗi cụ thể cho **build**.
- **multitask** - Điều phối các yêu cầu lớn bằng cách chia chúng thành các luồng công việc độc lập, chạy song song và tích hợp kết quả.

Ngoài ra còn có một subagent **general** dùng cho các tìm kiếm phức tạp và tác vụ nhiều bước.
Agent này được sử dụng nội bộ và có thể gọi bằng cách dùng `@general` trong tin nhắn.

Tìm hiểu thêm về [agents](https://autopilot.ai/docs/agents).

### Tài liệu

Để biết thêm thông tin về cách cấu hình Autopilot, [**hãy truy cập tài liệu của chúng tôi**](https://autopilot.ai/docs).

### Đóng góp

Nếu bạn muốn đóng góp cho Autopilot, vui lòng đọc [tài liệu hướng dẫn đóng góp](./CONTRIBUTING.md) trước khi gửi pull request.

### Xây dựng trên nền tảng Autopilot

Nếu bạn đang làm việc trên một dự án liên quan đến Autopilot và sử dụng "autopilot" như một phần của tên dự án, ví dụ "autopilot-dashboard" hoặc "autopilot-mobile", vui lòng thêm một ghi chú vào README của bạn để làm rõ rằng dự án đó không được xây dựng bởi đội ngũ Autopilot và không liên kết với chúng tôi dưới bất kỳ hình thức nào.

---

**Tham gia cộng đồng của chúng tôi** [Discord](https://discord.gg/autopilot) | [X.com](https://x.com/autopilot)
