# 🧠 Product Requirements Document (PRD) – Fake My Run (Clone)

## 1. 🎯 Overview

**Product Name:** Fake My Run (Open-Source Clone)
**Type:** Web Application (Responsive, Desktop-focused)
**Goal:**
Tạo ra một công cụ cho phép người dùng vẽ hoặc fake một lộ trình chạy/đạp xe trên bản đồ tương tác, tự động sinh ra các chỉ số mô phỏng (pace, heart rate, elevation) và xuất file `.gpx` hoặc `.fit` để import vào các nền tảng như Strava, Garmin Connect.

---

## 2. 👤 Target Audience
- Cá nhân sử dụng nội bộ (Personal Use).
- Runners/Cyclists muốn giả lập lộ trình để test hoặc che giấu vị trí thực, giữ nguyên các thông số tập luyện mong muốn.
- **Lưu ý:** Không thương mại hóa, không cần hệ thống Token/Payment hay Authentication.

---

## 3. 🧩 Core Features (Mô phỏng fakemy.run/create)

### 3.1 Giao diện bản đồ & Vẽ Lộ Trình (Map Interaction)
- **Interactive Map:** Bản đồ hiển thị toàn màn hình/khu vực lớn, hỗ trợ thu phóng và kéo thả.
- **Search Location:** Box tìm kiếm địa chỉ/thành phố để nhảy nhanh đến khu vực cần tạo route.
- **Drawing Modes:**
  - **Manual Draw (Straight Line):** Click các điểm để nối thành polyline đường thẳng.
  - **Align to Road (Snap to route):** Nút bấm hoặc chế độ tự động gióng đường vẽ vào mạng lưới đường giao thông thực tế (sử dụng Routing API như OSRM hoặc Mapbox).
- **Shape Presets:**
  - **Heart / Circle:** Tự động gen ra một route hình trái tim/tròn ở giữa màn hình.
  - **Scale Slider:** Thanh trượt để phóng to/thu nhỏ kích thước của khối hình preset.
- **Map Tools:** 
  - Nút Clear (thùng rác) để xóa toàn bộ waypoints.
  - Toggle ẩn/hiện Map Waypoints (các điểm được click).

### 3.2 Tác Vụ & Thông Tin Chuyến Đi (Activity Details)
- **Activity Toggle:** Chuyển đổi giữa `Run` và `Bike`. (Ảnh hưởng đến pace range và đơn vị đo).
- **Live Stats (Tính toán Real-time):**
  - **Distance:** Tổng chiều dài route (km / dặm).
  - **Duration:** Thay đổi theo Distance và Average Pace được thiết lập.
  - **Elevation Gain:** Tính tổng độ cao leo được (fake random hợp lý hoặc call Elevation API).
  - **Pace:** Hiển thị pace trung bình.
- **Pace Configuration:**
  - **Pace Units:** Dropdown chọn `min/km`, `min/mile`, `km/h`, `mph`.
  - **Average Pace Slider:** Thiết lập mốc pace trung bình.
  - **Pace Inconsistency Slider (0% - 100%):** Mức độ "nhiễu" của pace. 0% là chạy đều tăm tắp, >0% sẽ sinh ra sai số ngẫu nhiên nhưng mượt mà (sử dụng smooth random / Perlin noise) để dữ liệu chân thực.
- **Heart Rate Simulation:**
  - Toggle bật/tắt Fake HR.
  - Logic: HR tăng khi leo dốc hoặc khi pace tăng tạm thời do Inconsistency.
- **Metadata Fields:**
  - **Run Name:** Tên chuyến đi (Text input).
  - **Date & Start Time:** Chọn ngày và giờ (HH:MM) bắt đầu chuyến đi.
  - **Description:** Box nhập miêu tả nếu cần.

### 3.3 Data Visualization (Biểu đồ)
- **Pace Profile Chart:** Line chart hiển thị thay đổi Pace theo Distance (trực quan hóa độ nhiễu Inconsistency).
- **Elevation Profile Chart:** Line chart hiển thị Elevation theo Distance.

### 3.4 Export System
- **Generate Data:** Nội suy (interpolate) các trackpoints với tần suất phù hợp (ví dụ: mỗi 1 giây hoặc 3-5 mét).
- **Download format:** `.gpx` chứa đầy đủ schema `<trkpt>` (với `<time>`, `<ele>`, và HR extension `<extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>...`).

---

## 4. ⚙️ Core Technical Logic

### 4.1 Route Interpolation & Physics
- Để fake dữ liệu chuẩn xác, ta không chỉ tính tọa độ mà phải tính **Time**.
- Từ waypoint, chia tuyến đường thành rất nhiều điểm nhỏ (khoảng cách $\Delta t = 1s$).
- Vận tốc tại thời điểm $t$: $V(t) = V_{\text{base}} \times (1 + \text{Noise}(t))$, từ đó tính ra quãng đường đi được trong 1 giây, rồi mapping lên bản đồ.
### 4.2 Routing Engine (Align to Road)
- Ưu tiên dùng **OSRM (Open Source Routing Machine)** public API để snap các đoạn đường (miễn phí, không API Key) do ứng dụng là personal use. Nếu cần đẹp và nhanh hơn, thay bằng Mapbox/Google API.
### 4.3 Realistic Noise Generation
- Không dùng `Math.random()` đơn thuần (sẽ tạo biểu đồ răng cưa vô lý).
- Dùng thuật toán **1D Perlin Noise** hoặc **Random Walk Smoothing** để pace thay đổi tự nhiên (như thật).
### 4.4 Elevation Matching
- Cắt thành nhiều điểm, sau đó gọi Open-Elevation public API hoặc OpenTopoData để lấy height map, hoặc sinh random smooth noise nốt nếu API chậm rủi ro.

---

## 5. 🧱 Tech Stack
- **Framework:** Next.js 15 (React), App Router, TypeScript.
- **Styling:** Tailwind CSS, dùng UI System (như shadcn/ui) cho các slider, toggle, inputs.
- **Map Library:** 
  - `leaflet` + `react-leaflet` (hoàn toàn miễn phí, dễ mix với OSRM).
  - Hoặc `react-map-gl` (Mapbox) – đẹp hơn nhưng cần cung cấp API Key.
- **Spatial Utils:** `@turf/turf` (đo distance, along, interpolation, bezier).
- **Charts:** `recharts` hoặc `chart.js` để render Pace/Elevation Profile.
- **GPX Generator:** Tạo chuỗi XML thuần trong JS/TS, dễ kiểm soát header và extension HR.

---

## 6. 🚀 Lộ Trình Phát Triển (MVP Phasing)

| Phase | Focus | Output |
| --- | --- | --- |
| **Phase 1: Vẽ bản đồ & UI Core** | Setup Next.js, Map Leaflet, vẽ line thủ công, thanh công cụ UI bên phải. | Chọn điểm trên map tạo straight-line. Bắt các input. |
| **Phase 2: Snap to Road & Shapes** | Tích hợp OSRM để bám đường đi. Tích hợp turf.js gen Circle/Heart. | "Align Path to Road" hoạt động. Vẽ Circle bằng 1 click. |
| **Phase 3: Fake Data Engine** | Viết algorithm Perlin noise, interpolation time & distance. | Chart Pace & Elevation hiển thị đúng logic nhiễu. |
| **Phase 4: GPX Builder** | Xuất XML đúng chuẩn Strava, gắn HR extension. | User tải thành công `run.gpx` và import ăn liền. |

---

## 7. ⚖️ Edge Cases & Xử Lý Lỗi
- **Quãng đường quá ngắn (< 50m):** Vô hiệu hóa nút Download.
- **API OSRM bị rate limit/fail:** Fallback về chế độ Manual vẽ đường thẳng.
- **Tạo lộ trình đi qua đại dương/nước:** OSRM sẽ báo lỗi -> Báo Toast đỏ cho user.
- **Kích thước file (.gpx) quá to:** Nếu đoạn đường dài >100km, giảm sampling rate thành 5s/điểm thay vì 1s.