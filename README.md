# Món Quà Giáng Sinh & Tết — Dành Tặng Người Yêu

Trang web tương tác lãng mạn kết hợp **Đêm Giáng Sinh** và **Xuân Tết Sum Vầy**, được thiết kế theo tông đêm nhung sâu & ánh vàng kim ấm áp.

## Tính năng nổi bật

1. **Hộp quà 3D mở màn (`preserve-3d`)**: Có thể kéo xoay mọi góc 3D bằng chuột hoặc cảm ứng, chạm để mở nắp hộp bung ánh sáng vàng kim và pháo hoa.
2. **Không gian kép Giáng Sinh ⇄ Tết Xuân**:
   - **Đêm Giáng Sinh**: Cây thông ánh sáng 3D xoay mượt mà, tuyết rơi và 4 món quà ẩn trên cây.
   - **Xuân Tết Sum Vầy**: Cành đào & mai vàng nở rộ, cánh hoa bay, pháo hoa rực rỡ và 4 bao lì xì / đèn lồng / quẻ xuân bí mật.
3. **Bức thư bí mật cuối cùng**: Tự động mở khóa khi người nhận khám phá đủ 8 món quà (kèm pháo hoa hình trái tim).
4. **Bộ đếm ngày yêu & Đếm ngược Giao thừa**: Đếm từng giây từ ngày bắt đầu yêu và đếm ngược tới Tết Dương Lịch / Tết Nguyên Đán Đinh Mùi (06/02/2027).
5. **Hộp nhạc tích hợp (Web Audio API)**: Tự tạo giai điệu chuông êm dịu cho cả mùa Noel và mùa Xuân mà không cần file nhạc ngoài.
6. **Tùy chỉnh & Xuất link gửi tặng riêng**: Nhấn nút `Tùy chỉnh` (góc trên bên phải) để nhập tên hai bạn, ngày yêu, sửa lời chúc và tạo link chia sẻ riêng (`#gift=...`).

## Cách mở xem & gửi tặng người yêu

- **Xem ngay trên máy**: Mở trực tiếp file `index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Safari) hoặc chạy server tĩnh:
  ```powershell
  python -m http.server 8080
  ```
- **Chỉnh sửa mặc định lâu dài**: Mở file `config.js` để sửa `senderName`, `recipientName`, `loveStartDate`, các lời chúc và `finalLetter`.
- **Gửi link cho người yêu**: Đưa thư mục này lên **GitHub Pages**, **Vercel**, hoặc **Netlify** (miễn phí, không cần bước build), sau đó gửi URL cho người yêu.
