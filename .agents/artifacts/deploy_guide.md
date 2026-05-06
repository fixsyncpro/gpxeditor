# 🚀 Deploy FakeMyRun lên Vercel

> Vercel là nền tảng chính thức của Next.js — **miễn phí**, deploy trong vài phút, không cần cấu hình gì.

---

## Bước 1 — Đảm bảo code đang trên Git

Nếu chưa có remote repository, tạo mới trên [GitHub](https://github.com/new):

```bash
# Trong thư mục dự án (Git Bash hoặc PowerShell)
git add .
git commit -m "ready for deploy"
git remote add origin https://github.com/YOUR_USERNAME/fake-my-run.git
git push -u origin main
```

> [!TIP]
> Nếu bạn chưa có tài khoản GitHub, đăng ký miễn phí tại github.com

---

## Bước 2 — Đăng ký / Đăng nhập Vercel

1. Vào **[vercel.com](https://vercel.com)**
2. Click **"Sign Up"** → chọn **"Continue with GitHub"**
3. Cấp quyền cho Vercel truy cập GitHub

---

## Bước 3 — Import project

1. Từ Vercel Dashboard, click **"Add New..." → "Project"**
2. Tìm repo `fake-my-run` trong danh sách → click **"Import"**
3. Vercel sẽ tự phát hiện đây là Next.js app

**Cấu hình (giữ nguyên mặc định):**

| Trường | Giá trị |
|--------|---------|
| Framework Preset | Next.js ✅ (tự động) |
| Root Directory | `./` |
| Build Command | `next build` |
| Output Directory | `.next` |
| Environment Variables | Không cần (app dùng free APIs) |

4. Click **"Deploy"** → chờ ~2 phút

---

## Bước 4 — Xong! 🎉

Vercel sẽ tự cấp cho bạn URL dạng:
```
https://fake-my-run-abc123.vercel.app
```

Bạn có thể đổi thành custom domain trong phần **Settings → Domains** (nếu có domain riêng).

---

## Cập nhật code sau này

Mỗi lần push code lên GitHub, Vercel sẽ **tự động deploy** phiên bản mới:

```bash
git add .
git commit -m "update feature xyz"
git push
```

→ Vercel nhận webhook → build → deploy tự động trong ~1 phút.

---

## Alternatives (nếu không muốn dùng Vercel)

| Platform | Ghi chú |
|----------|---------|
| **Netlify** | Tương tự Vercel, cũng miễn phí. Vào netlify.com → "Add new site" → import từ GitHub |
| **Railway** | Linh hoạt hơn, có free tier 500h/tháng |
| **Cloudflare Pages** | Cực nhanh, miễn phí không giới hạn, nhưng cần thêm `output: 'export'` trong `next.config.ts` nếu dùng static export |

> [!WARNING]
> **Đừng dùng GitHub Pages** cho Next.js App Router — không hỗ trợ SSR.

---

## Checklist trước khi deploy

- [ ] `npm run build` chạy thành công không lỗi
- [ ] Code đã được commit lên GitHub
- [ ] Kiểm tra `/about` và `/how-it-works` hoạt động
- [ ] Test download GPX ít nhất 1 lần
