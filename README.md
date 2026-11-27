# PaintCraft 3D — Project Đồ họa Máy tính (Mốc Ngày 3)

Game Web 3D phong cách Minecraft (**Three.js**), áp dụng trực tiếp các thuật toán Đồ họa Máy tính trong folder `BaiTap`:
- **Bresenham vẽ đoạn thẳng** (`bai2_bresenham_duong_thang.cpp` & `bai3_to_mau_bien.cpp`)
- **Midpoint vẽ đường tròn & Ellipse** (`bai5_ve_duong_cong.cpp`)
- **Boundary Fill 4-liên thông — Queue (BFS), Stack (DFS), Đệ quy** (`bai3_to_mau_bien.cpp`)

## Tính năng hoàn chỉnh sau Ngày 3
- **Nhân vật & góc nhìn:** Nhân vật Minecraft 3D đi `WASD + Space`, giữ **Chuột Phải** (hoặc **`V`**) chuyển mượt **Thứ 3 (TPS) ⇄ Thứ 1 (FPS)** kèm viewmodel súng.
- **6 thùng sơn (`1–6` hoặc cuộn chuột):** 5 màu chuẩn Bài 3 (`Đỏ, Xanh lá, Xanh dương, Vàng, Tím`) + **thùng thứ 6: Sơn Trắng (Tẩy riêng 1 vùng)** bằng chính thuật toán Boundary Fill!
- **4 màn chơi + 1 chế độ Sandbox:**
  1. **Màn 1:** Giao Hình Học (Bài 3 — Tròn + Chữ nhật + Tam giác)
  2. **Màn 2:** Ngôi Nhà & Mặt Trời (Bresenham + Midpoint Circle & Ellipse)
  3. **Màn 3:** Khuôn Mặt Creeper (Minecraft Voxel Art)
  4. **Màn 4:** Tranh Kính Màu (Thử thách 12 mảnh ghép đa vùng)
  5. **Sandbox:** Bấm **`B`** để tự kẻ đường biên Bresenham trên khung tranh 3D rồi bắn súng sơn tự do!
- **Âm thanh tổng hợp Web Audio API (`js/sound.js`):** Không cần tải file mp3 ngoài, phím **`M`** bật/tắt tiếng nhanh.
- **Server tự né cổng đang bận (`server.mjs`):** Tự chọn cổng trống trên `127.0.0.1:5500+`, không đụng các cổng Docker đang chạy.

## Cách chạy
- Click đúp `start_game.bat` hoặc chạy `node server.mjs --open` trong thư mục `gameLab`.
