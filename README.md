# Hội Cờ Việt

Trà quán trực tuyến miễn phí gồm **14 trò chơi bàn cờ, dân gian và tụ họp** tối ưu cho điện thoại (mobile-first), thiết kế theo phong cách thủ công *Giấy Dó & Gốm Men Ngọc* và chế độ tối *Đêm Hội Đèn Lồng*.

- **Chơi ngay trên GitHub Pages:** https://nhleven.github.io/GameAllinOne/

## 14 Trò Chơi

### Tụ họp (`party`)
- **Ma Sói** (`werewolf`) — Suy luận ban ngày, ẩn mình trong đêm (4–12 người, hỗ trợ phòng nhiều máy).
- **Ai Là Gián Điệp** (`spyfall`) — 24 địa điểm Việt Nam & quốc tế, đồng hồ đếm ngược, bảng gạch tên (3–10 người, hỗ trợ phòng nhiều máy).
- **Mật Danh** (`codenames`) — Lưới 5×5 với 180+ từ tiếng Việt, vai Đội Trưởng & Đặc Vụ (4–10 người, hỗ trợ phòng nhiều máy).
- **Bài Đổi Màu** (`uno`) — Bộ bài 108 lá, cộng dồn `+2`, đổi chiều, đấu máy hoặc nhiều máy (1–4 người, hỗ trợ phòng nhiều máy).

### Dân gian Việt Nam (`folk`)
- **Ô Ăn Quan** (`oanquan`) — Đủ luật rải quân, ăn dồn, rải lại khi hết dân & vay nợ.
- **Cờ Gánh** (`coganh`) — Đủ luật gánh chéo/thẳng, vây (chẹt) & Luật Mở.
- **Cờ Hùm** (`cohum`) — Đúng bàn Hang Hùm 29 nút, Hùm nhảy liên hoàn vs 15 Trâu vây.
- **Bầu Cua Tôm Cá** (`baucua`) — Lắc bát úp gốm thủ công, chỉ dùng điểm vui miễn phí.

### Chiến thuật, Cổ điển & Gia đình
- **Cờ Vua** (`chess`)
- **Cờ Tướng** (`xiangqi`)
- **Cờ Caro** (`caro`)
- **Cờ Cá Ngựa** (`ludo`)
- **Cờ Lật** (`reversi`)
- **Cờ Nhảy** (`checkers`)

## Phòng Nhiều Máy (WebRTC P2P + Local Tab)

- Chạm **Phòng nhiều máy** ngay tại sảnh hoặc trong hộp thoại cài đặt của các trò tụ họp.
- **Kết nối đa thiết bị (P2P):** Tự động nạp PeerJS (WebRTC) theo nhu cầu khi bạn tạo/vào phòng — không cần máy chủ backend khi chơi trên GitHub Pages. Chia sẻ mã 5 ký tự hoặc link mời dạng `#room=K7M9P`.
- **Đồng bộ nhiều tab:** Song song với WebRTC, `BroadcastChannel` giúp thử nghiệm hoặc chơi ngay trên nhiều tab cùng trình duyệt kể cả khi không có Internet.

## Tài Khoản, Giờ Chơi & Thành Tựu

- **Khách hoặc Tài khoản cá nhân:** Lưu hoàn toàn trên thiết bị (`localStorage`), tách riêng thống kê và ván đang dở theo từng tài khoản, hỗ trợ đặt mã PIN tùy chọn.
- **Theo dõi giờ chơi & 12 thành tựu:** Ghi nhận thời gian chơi thực tế, chuỗi thắng cao nhất, lịch sử 40 ván gần nhất và 12 huy hiệu Việt hóa.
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

# Đóng gói thành 1 file HTML độc lập tại dist/boardgame_hub.html
npm run build:standalone
```
