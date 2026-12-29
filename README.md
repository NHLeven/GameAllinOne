# Hội Cờ Việt

Trà quán trực tuyến miễn phí gồm **19 trò chơi bàn cờ, trinh thám, dân gian và tụ họp** tối ưu cho điện thoại (mobile-first), kết hợp **góc nhìn bàn gỗ 3D & nhân vật ngồi bàn** (tùy chọn bật/tắt `3D`/`2D` ngay trên thanh đầu bàn cờ), theo phong cách thủ công *Giấy Dó & Gốm Men Ngọc* và chế độ tối *Đêm Hội Đèn Lồng*.

- **Chơi ngay trên GitHub Pages:** https://nhleven.github.io/GameAllinOne/

## Góc Nhìn Bàn 3D & Nhân Vật Ngồi Bàn

- **Chế độ mặc định 3D (`table3d`):** Bàn cờ đặt nghiêng trên mặt bàn gỗ óc chó đinh đồng giữa không gian trà quán đèn lồng ấm áp. Các bàn cờ chiến thuật dùng góc nghiêng sâu (`18°`), các trò thẻ bài/đọc chữ dùng góc nghiêng dịu (`8°`) để chữ luôn sắc nét và chạm chính xác trên màn hình điện thoại `390×844`.
- **Nút chuyển nhanh `3D`/`2D`:** Chuyển tức thì giữa góc nhìn bàn 3D và bàn phẳng 2D trong lúc chơi, tự động lưu lựa chọn.
- **6 nhân vật Việt hóa:** Chọn nhân vật của bạn ngay trong **Tài khoản → Hồ sơ** (*Thư Sinh*, *Nữ Hiệp*, *Thám Tử*, *Kỳ Thủ*, *Lữ Khách*, *Trà Sư*) cùng nút thả biểu cảm nhanh với bong bóng thoại trên bàn.

## 19 Trò Chơi

### Trinh thám (`mystery`)
- **Hồ Sơ Trinh Thám** (`detective`) — 5 vụ án Việt Nam trọn vẹn, soi chứng cứ, chất vấn nghi phạm, lập bảng loại trừ & phá án xếp hạng `S/A/B` (1–4 người, hỗ trợ phòng nhiều máy).

### Tụ họp (`party`)
- **Mèo Nổ** (`explodingkittens`) — Rút bài né bom mèo, gỡ kíp, ghép đôi Mèo Phở/Trà Sữa/Nón Lá/Dưa Hấu, xem tương lai & `Không!` (2–4 người, hỗ trợ phòng nhiều máy).
- **Thật Hay Thách** (`truthordare`) — Quay chai chọn người, 180+ lá bài qua 6 chủ đề, đồng hồ thử thách & hình phạt vui (2–10 người, hỗ trợ phòng nhiều máy).
- **Ma Sói** (`werewolf`) — Suy luận ban ngày, ẩn mình trong đêm (4–12 người, hỗ trợ phòng nhiều máy).
- **Ai Là Gián Điệp** (`spyfall`) — 24 địa điểm Việt Nam & quốc tế, đồng hồ đếm ngược, bảng gạch tên (3–10 người, hỗ trợ phòng nhiều máy).
- **Mật Danh** (`codenames`) — Lưới 5×5 với 180+ từ tiếng Việt, vai Đội Trưởng & Đặc Vụ (4–10 người, hỗ trợ phòng nhiều máy).
- **Bài Đổi Màu** (`uno`) — Bộ bài 108 lá, cộng dồn `+2`, đổi chiều, đấu máy hoặc nhiều máy (1–4 người, hỗ trợ phòng nhiều máy).

### Gia đình & Chiến thuật hiện đại
- **Cờ Tỷ Phú** (`monopoly`) — Bàn 24 ô danh thắng Việt Nam, xây nhà/khách sạn, thẻ Cơ Hội & Khí Vận (1–4 người).
- **Đảo Catan** (`catan`) — Đảo 19 lục giác, 54 đỉnh, 72 cạnh, trao đổi cảng `3:1`/ngân hàng `4:1`, Đường Dài Nhất & Quân Đội Lớn Nhất (1–4 người).
- **Cờ Cá Ngựa** (`ludo`)

### Dân gian Việt Nam (`folk`)
- **Ô Ăn Quan** (`oanquan`) — Đủ luật rải quân, ăn dồn, rải lại khi hết dân & vay nợ.
- **Cờ Gánh** (`coganh`) — Đủ luật gánh chéo/thẳng, vây (chẹt) & Luật Mở.
- **Cờ Hùm** (`cohum`) — Đúng bàn Hang Hùm 29 nút, Hùm nhảy liên hoàn vs 15 Trâu vây.
- **Bầu Cua Tôm Cá** (`baucua`) — Lắc bát úp gốm thủ công, chỉ dùng điểm vui miễn phí.

### Chiến thuật & Cổ điển
- **Cờ Vua** (`chess`)
- **Cờ Tướng** (`xiangqi`)
- **Cờ Caro** (`caro`)
- **Cờ Lật** (`reversi`)
- **Cờ Nhảy** (`checkers`)

## Phòng Nhiều Máy (WebRTC P2P + Local Tab)

- Chạm **Phòng nhiều máy** ngay tại sảnh hoặc trong hộp thoại cài đặt của các trò hỗ trợ phòng.
- **Kết nối đa thiết bị (P2P):** Tự động nạp PeerJS (WebRTC) theo nhu cầu khi bạn tạo/vào phòng — không cần máy chủ backend khi chơi trên GitHub Pages. Chia sẻ mã 5 ký tự hoặc link mời dạng `#room=K7M9P`.
- **Đồng bộ nhiều tab:** Song song với WebRTC, `BroadcastChannel` giúp thử nghiệm hoặc chơi ngay trên nhiều tab cùng trình duyệt kể cả khi không có Internet.

## Tài Khoản, Giờ Chơi & 14 Thành Tựu

- **Khách hoặc Tài khoản cá nhân:** Lưu hoàn toàn trên thiết bị (`localStorage`), tách riêng thống kê, nhân vật ngồi bàn 3D và ván đang dở theo từng tài khoản, hỗ trợ đặt mã PIN tùy chọn.
- **Theo dõi giờ chơi & 14 thành tựu:** Ghi nhận thời gian chơi thực tế, chuỗi thắng cao nhất, lịch sử 40 ván gần nhất và 14 huy hiệu Việt hóa (gồm *Thám Tử Lừng Danh* và *Ông Trùm & Nhà Khai Phá*).
- **Sao lưu & khôi phục:** Xuất/nhập mã hồ sơ Base64 an toàn UTF-8 để chuyển dữ liệu sang máy khác.

## Máy Chủ LAN Nội Bộ (Tùy chọn)

Chạy bằng Node.js 22+ không cần cài thêm thư viện:

```bash
npm run start:lan
```

Máy chủ phục vụ toàn bộ ứng dụng tại `http://localhost:3000` (cùng địa chỉ IP Wi-Fi nội bộ để các điện thoại trong nhà truy cập nhanh) và cung cấp API SSE relay `/api/lan-room/:code/events` & `/api/lan-room/:code/send`.

## Kiểm Thử & Đóng Gói

```bash
# Chạy toàn bộ unit tests cho các engine thuần JS
npm test

# Đóng gói thành 1 file HTML độc lập tại dist/boardgame_hub.html (22 CSS + 27 JS)
npm run build:standalone
```
