# Hội Cờ Việt

Hội Cờ Việt là sảnh trò chơi trực tuyến miễn phí gồm **19 trò chơi bàn cờ, trinh thám, dân gian và tụ họp** tối ưu cho điện thoại (mobile-first), mang phong cách **góc nhìn thứ nhất (POV) quán cờ vỉa hè hoàng hôn lấy cảm hứng từ Capote** (nền quán gạch men nắng chiều vàng ấm, mặt bàn nhựa vàng Boteco `#F5BA22`, viền mực nâu đậm comic `2–2.5px #1E1510`, bóng đổ cứng sắc nét, thẻ người chơi màu cobalt/đỏ trên giấy kem `#FFF7E6` và thanh phím espresso tối bán trong suốt), **nhân vật người que ngồi quanh bàn đa giác đều N cạnh**, **xúc xắc ngà & thẻ bài 3D xanh cobalt**, **bầu không khí đêm Ma Sói** và **đàm thoại micro trực tiếp P2P** — kèm chế độ tối **Betejack** ấm cúng.

- **Chơi ngay trên GitHub Pages:** https://nhleven.github.io/GameAllinOne/

## 7 Nâng Cấp Bàn POV, 3D & Giọng Nói

1. **Hình nhân người que ngồi bàn (`renderStickFigureSvg`):** 6 tạo hình Việt hóa (*Thư Sinh*, *Nữ Hiệp*, *Thám Tử*, *Kỳ Thủ*, *Lữ Khách*, *Trà Sư*) phối bảng màu quán cờ Capote, nét mực `#1E1510` sắc sảo, 7 biểu cảm (`idle`, `active`, `thinking`, `win`, `alert`, `speaking`, `sleeping`), thẻ bài cầm trên tay và hiệu ứng bóng mờ khi bị loại.
2. **Bàn đa giác đều N cạnh (`getTablePolygon`):** Tự động biến hình theo đúng số người chơi (`2..12`): bàn chữ nhật đối diện (2 người), tam giác, tứ giác, ngũ giác, lục giác, bát giác đến thập nhị giác đều kiểu bàn nhựa vàng Boteco viền mực `#1E1510` — cạnh bạn ngồi luôn nằm ngang phía dưới.
3. **Góc nhìn boteco POV nghiêng xuống, quay đầu, tilt & zoom camera (`getPovCameraTransform`):** Thanh panorama phía trên hiển thị thẻ người chơi dải màu cobalt/đỏ gắn số thứ tự cho phép kéo ngang, trượt thanh góc nhìn (`-75°..+75°`) hoặc chạm từng đối thủ để quay đầu. Mặt bàn mặc định nghiêng nhìn xuống chân thực (`24°` bàn cổ điển, `15°` bàn dày chữ/thẻ bài). Thanh công cụ nổi bên trái và cụm nút camera (`+`, `−`, `⟲`, `∠`, `⌖`) phong cách phím espresso tối giúp phóng to/thu nhỏ (`0.88–1.10`), ngó trái/phải (`-38°` / `+38°` / `0°`), đổi độ nghiêng nhìn xuống (`0°` / `+8°` / `-10°`) và căn giữa tức thì — trên điện thoại dọc, cụm nút camera tự xếp gọn cạnh pill báo lượt để không che bàn cờ.
4. **Cử chỉ bài xòe quạt cầm trên tay & quăng chồng bài 3D (`cardstack3d.js`):** Các trò bài (*UNO*, *Mèo Nổ*) xòe bài theo cung cong cầm tay tự nhiên, cho phép chạm hoặc **kéo quăng lá bài lên bàn** kèm hiệu ứng bóng bay, độ xoay/lệch tự nhiên và chồng bài 3D lưu bền vững trên mặt bàn.
5. **Xúc xắc, thẻ bài & mô hình 3D cel-shaded (`fx3d.js`, `models3d.js`):** Khối lập phương xúc xắc ngà ấm viền mực `#1E1510` chấm đỏ `#DF2A22` (cùng xúc xắc vàng & Bầu Cua) lăn nảy bóng đổ thật, lá bài mặt lưng xanh cobalt viền vàng bay theo quỹ đạo 3D, cùng thư viện mô hình SVG cel-shaded 3D (nhà/khách sạn Cờ Tỷ Phú, quân cờ 3D, cọc tiền, địa hình/làng/thành phố/kẻ cướp Catan).
6. **Bầu không khí đêm Ma Sói, bình minh & căng thẳng:** Tự động tối dần khung cảnh thành trời đêm ánh trăng sao khi vào pha Đêm của *Ma Sói* (nhân vật nhắm mắt `zZz`), rạng đông vàng hồng ở pha Bình minh và viền đỏ ấm khi nguy hiểm tăng cao (*Mèo Nổ* / *Thợ Săn*).
7. **Micro đàm thoại WebRTC P2P (`voice.js`):** Nút micro ngay trên thanh đầu bàn cờ và thanh tiện ích bên trái hỗ trợ thoại trực tiếp qua PeerJS kèm phát hiện giọng nói (VAD) và chuyển tiếp trạng thái nói qua host phòng, hiển thị sóng âm quanh đầu nhân vật đang nói.

> Giữ nút chuyển nhanh **`POV` / `2D`** trên thanh đầu bàn cờ để đổi tức thì giữa góc nhìn POV và bàn phẳng 2D (tự động lưu lựa chọn).

## 19 Trò Chơi

### Trinh thám (`mystery`)
- **Hồ Sơ Trinh Thám** (`detective`) — 5 vụ án Việt Nam trọn vẹn, soi chứng cứ, chất vấn nghi phạm, lập bảng loại trừ & phá án xếp hạng `S/A/B` (1–4 người, hỗ trợ phòng nhiều máy).

### Tụ họp (`party`)
- **Mèo Nổ** (`explodingkittens`) — Rút bài né bom mèo, gỡ kíp, ghép đôi Mèo Phở/Trà Sữa/Nón Lá/Dưa Hấu, xem tương lai & `Không!` (2–4 người, hỗ trợ phòng nhiều máy).
- **Thật Hay Thách** (`truthordare`) — Quay chai chọn người, 180+ lá bài qua 6 chủ đề, đồng hồ thử thách & hình phạt vui (2–10 người, hỗ trợ phòng nhiều máy).
- **Ma Sói** (`werewolf`) — Suy luận ban ngày, ẩn mình trong đêm ánh trăng (4–12 người, hỗ trợ phòng nhiều máy).
- **Ai Là Gián Điệp** (`spyfall`) — 24 địa điểm Việt Nam & quốc tế, đồng hồ đếm ngược, bảng gạch tên (3–10 người, hỗ trợ phòng nhiều máy).
- **Mật Danh** (`codenames`) — Lưới 5×5 với 180+ từ tiếng Việt, vai Đội Trưởng & Đặc Vụ (4–10 người, hỗ trợ phòng nhiều máy).
- **Bài Đổi Màu** (`uno`) — Bộ bài 108 lá xòe quạt cầm tay, cộng dồn `+2`, đổi chiều, đấu máy hoặc nhiều máy (1–4 người, hỗ trợ phòng nhiều máy).

### Gia đình & Chiến thuật hiện đại
- **Cờ Tỷ Phú** (`monopoly`) — Bàn 24 ô danh thắng Việt Nam, xây nhà/khách sạn, thẻ Cơ Hội & Khí Vận (1–4 người).
- **Đảo Catan** (`catan`) — Đảo 19 lục giác, 54 đỉnh, 72 cạnh, trao đổi cảng `3:1`/ngân hàng `4:1`, Đường Dài Nhất & Quân Đội Lớn Nhất (1–4 người).
- **Cờ Cá Ngựa** (`ludo`)

### Dân gian Việt Nam (`folk`)
- **Ô Ăn Quan** (`oanquan`) — Đủ luật rải quân, ăn dồn, rải lại khi hết dân & vay nợ.
- **Cờ Gánh** (`coganh`) — Đủ luật gánh chéo/thẳng, vây (chẹt) & Luật Mở.
- **Cờ Hùm** (`cohum`) — Đúng bàn Hang Hùm 29 nút, Hùm nhảy liên hoàn vs 15 Trâu vây.
- **Bầu Cua Tôm Cá** (`baucua`) — Lắc bát úp gốm & xúc xắc Bầu Cua 3D, chỉ dùng điểm vui miễn phí.

### Chiến thuật & Cổ điển
- **Cờ Vua** (`chess`)
- **Cờ Tướng** (`xiangqi`)
- **Cờ Caro** (`caro`)
- **Cờ Lật** (`reversi`)
- **Cờ Nhảy** (`checkers`)

## Phòng Nhiều Máy (WebRTC P2P + Local Tab)

- Chạm **Phòng nhiều máy** ngay tại sảnh hoặc trong hộp thoại cài đặt của các trò hỗ trợ phòng.
- **Kết nối đa thiết bị (P2P + Voice):** Tự động nạp PeerJS (WebRTC) theo nhu cầu khi bạn tạo/vào phòng — đồng bộ ván đấu và thoại micro trực tiếp không cần máy chủ backend trên GitHub Pages. Chia sẻ mã 5 ký tự hoặc link mời dạng `#room=K7M9P`.
- **Đồng bộ nhiều tab:** Song song với WebRTC, `BroadcastChannel` giúp thử nghiệm hoặc chơi ngay trên nhiều tab cùng trình duyệt kể cả khi không có Internet.

## Tài Khoản, Giờ Chơi & 14 Thành Tựu

- **Khách hoặc Tài khoản cá nhân:** Lưu hoàn toàn trên thiết bị (`localStorage`), tách riêng thống kê, nhân vật người que ngồi bàn POV và ván đang dở theo từng tài khoản, hỗ trợ đặt mã PIN tùy chọn.
- **Theo dõi giờ chơi & 14 thành tựu:** Ghi nhận thời gian chơi thực tế, chuỗi thắng cao nhất, lịch sử 40 ván gần nhất và 14 huy hiệu Việt hóa.
- **Sao lưu & khôi phục:** Xuất/nhập mã hồ sơ Base64 an toàn UTF-8 để chuyển dữ liệu sang máy khác.

## Máy Chủ LAN Nội Bộ (Tùy chọn)

Chạy bằng Node.js 22+ không cần cài thêm thư viện:

```bash
npm run start:lan
```

Máy chủ phục vụ toàn bộ ứng dụng tại `http://localhost:3000` (cùng địa chỉ IP Wi-Fi nội bộ) và cung cấp API SSE relay `/api/lan-room/:code/events` & `/api/lan-room/:code/send`.

## Kiểm Thử & Đóng Gói

```bash
# Chạy toàn bộ unit tests cho các engine thuần JS
npm test

# Đóng gói thành 1 file HTML độc lập tại dist/boardgame_hub.html (24 CSS + 31 JS)
npm run build:standalone
```
