# Implementation Plan: Fake My Run (Personal Clone)

## Goal Summary

Phát triển ứng dụng Web giả lập lộ trình chạy/đạp xe và xuất file `.gpx` chuyên biệt vượt qua thuật toán kiểm duyệt của Strava. Dự án là bản personal clone tập trung vào hiệu suất tạo fake route với công nghệ: **Leaflet + OSRM**, UI với **Tailwind + shadcn/ui** (Dark mode default) và quản lý state không cần backend thông qua **Zustand + localStorage**.

---

## User Review Required

> [!IMPORTANT]
> - Vui lòng kiểm tra kỹ kịch bản xuất **GPX (Strava Optimize)** dưới đây. 
> - Bạn có đồng ý cho tôi khởi tạo nền tảng Next.js trong thư mục hiện tại của bạn không? Chạy lệnh `npx create-next-app@latest .`

---

## Proposed Changes & Architecture

### 1. Khởi tạo Dự Án (Core Setup)
- **Framework:** Khởi tạo Next.js 15 (App Router, TypeScript).
- **Styling:** Cài đặt Tailwind CSS và config shadcn/ui cho Dark Mode mặc định (với css variables chuyên biệt).
- **State Management:** Cài đặt `zustand` và dùng middleware `persist` để tự động lưu state xuống `localStorage`.

### 2. Giao Diện Người Dùng (UI/UX)
- Giao diện chia 2 cột (Map 70%, Right Panel 30%).
- Tích hợp các Component shadcn:
  - `Slider`: Cho Base Pace và Pace Inconsistency.
  - `Switch / Toggle`: Cho chế độ Run/Bike, Snap to Road / Direct Line.
  - `ThemeToggle`: Switch Dark/Light Mode.
  - `Button`, `Input`, `Label` cho chi tiết chuyến đi (Run Name, Date...).

### 3. Bản Đồ & Định Tuyến (Leaflet + OSRM)
- Tích hợp `react-leaflet` làm công cụ hiển thị chính.
- **Tương tác vẽ:** Click tạo điểm.  
- **Cơ chế Snap / Direct:**
  - Nếu `mode = direct`: Nối trực tiếp bằng khoảng cách Haversine.
  - Nếu `mode = snap`: Gọi fetch API tới `http://router.project-osrm.org/route/v1/foot/` (hoặc `driving`) để lấy decode polyline làm route. Mix 2 mode bằng logic bắt vị trí điểm ảnh.

### 4. Thuật toán mô phỏng (Data Fake Engine - Optimize cho Strava)
- **Nội suy tọa độ (Interpolation):**
  - Chuyển `polyline` thu được thành các véc-tơ ngắn (ví dụ: mỗi điểm cách nhau 5-10m) bằng `@turf/along` và `@turf/length`.
- **Logic Pace & Time:**
  - `baseVelocity` (m/s) = Tính từ Base Pace.
  - Vận tốc tại mỗi đoạn: `v = baseVelocity + randomNoise` (chỉ random trong khoảng `inconsistency` phần trăm).
  - Khắc phục lỗi Strava: Dịch chuyển timestamp theo `Δt = Δd / v`. Cập nhật chuỗi thời gian liên tục không thể nhảy cóc.
- **Logic Elevation:**
  - Sử dụng 1 hàm kết hợp: `base_elevation + A * Math.sin(distance * freq) + random_noise`.
- **Sinh GPX:**
  - Build hệ text XML cho định dạng chuẩn `<gpx>`, gói đầy đủ `<trkpt>`, `<ele>`, `<time>`.
  - Cung cấp tính năng Download trực tiếp trên trình duyệt.

---

## Open Questions

- Không có câu hỏi mở khác ngoài lệnh khởi tạo.

---

## Verification Plan

### Automated Tests
- Đảm bảo OSRM Routing decode đúng tuyến đường trên map.

### Manual Verification
- Vẽ một đường > 3km ngẫu nhiên.
- Tải file GPX.
- Upload thành công vào Strava, match đúng Distance, Time, Elevation và Pace consistency.
