# 🏃 Fake My Run (Personal Clone) - Walkthrough

## What Was Accomplished 🚀

Dựa trên bản thiết kế PRD và quyết định chiến lược của bạn, tôi đã hoàn thiện quá trình code MVP chỉ trong một phase duy nhất. Hiện tại, web app đã có đầy đủ logic để đáp ứng việc "vượt rào" thuật toán kiểm kê của Strava.

### 🌐 UI & Layout Architecture
- **Tech Stack Setup**: Ứng dụng đã được dựng form bằng Next.js 15 (App Router) với Tailwind CSS.
- **Dark Mode**: Giao diện mặc định là Dark Mode chuẩn thể thao (Sports UI).
- **Control Panel (`shadcn/ui`)**: Thanh tương tác nằm bên phải cung cấp tính năng thay đổi thông số dễ dàng bằng _sliders_ mượt mà và form gọn gàng.
- **State Management**: Sử dụng `zustand` kết hợp middleware Persist để tự động giữ lại thông số Pace, Noise và Date thay vì mất hoàn toàn khi F5.

### 🗺️ Map & Routing (`MapArea.tsx`)
1. **Leaflet + OpenStreetMap**: Bản đồ sử dụng gạch tối màu (Dark CartoCDN) để đồng bộ cực ngầu với UI.
2. **Direct Line Mode**: Chế độ này sử dụng thư viện `@turf/turf` để đo lường khoảng cách `Haversine` khi user click. Thích hợp cho leo núi hoặc đi xuyên nhà (off-road routes).
3. **Snap to Road Mode**: Gọi OSRM Routing Engine API để biến 2 waypoint click thẳng hàng thành một network polyline chạy vòng vèo bám sát các luồng đường phố thực tế. Trả về đúng `distance` thực.

### 🧠 Fake GPX Engine (`gpxGenerator.ts`)
1. Không phải generate số giây hay random loạn xạ, thuật toán đã chia cực tiểu tổng đường đi thành **nhiều block 5 mét**.
2. **Smooth Random Walk Pace**: Tốc độ ở mỗi block bị chi phối bởi một hàm nhiễu tăng giảm đều tay (biên độ tuỳ chỉnh qua _Inconsistency Slider_).
3. **Time Calculation**: Từ vector Vận tốc, suy ra được Thời gian ($\Delta t$) thực ở mỗi 5 mét, và cộng luỹ kế vào `startTime`.
4. **Mock Elevation & Heart Rate**: Thuật toán vẽ sóng Sin nhấp nhô theo chu kì quãng đường dài/ngắn để Strava ghi nhận Elevation, đồng thời nhúng thẻ Garmin extension `<gpxtpx:hr>` dựa trên phân tích Effort + Pace + Elevation độ thực tế cao.
5. Export trực tiếp thành file đuôi `.gpx` trên client mà file không chạm vào Backend máy chủ.

---

## 🧪 Verification 

> [!TIP]
> **Hướng Dẫn Kiểm Chứng (Dành cho Bạn):**
> 1. Mở http://localhost:3000 (Trang web hiện đang chạy ngon lành ở lệnh dev server ngầm).
> 2. Chuyển sang mode **"Snap"**, click chuột nối các điểm trên đường để tạo một Route dài khoảng 3km.
> 3. Kéo thả độ nhiễu Pace (Inconsistency) lên `5%` và gạt bật Heart Rate lên.
> 4. Nhấn **Export GPX** tải về máy.
> 5. Mở Strava web -> Upload Activity -> Chọn File. 

> [!IMPORTANT]
> **Mục tiêu Thành Công**: Xem Strava có từ chối file hay không. Nếu Strava thông qua mức độ nhiễu và vạch độ cao (Elevation/Pace Chart), đồng thời không báo "Unrealistic Pace" là chúng ta đã hoàn thành xuất sắc!
