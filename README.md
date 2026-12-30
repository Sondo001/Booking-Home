# 🏠 NhàViệt Rental — Quản lý đặt lịch phòng & cho thuê nhà nguyên căn

Ứng dụng web quản lý đặt phòng, cho thuê nhà nguyên căn, theo dõi thu chi, công nợ, báo cáo doanh thu, xuất Excel và đồng bộ đa người dùng qua Google Sheets.

---

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Kiến trúc](#-kiến-trúc)
- [Cài đặt nhanh](#-cài-đặt-nhanh)
- [Cấu hình Google Sheets](#-cấu-hình-google-sheets)
- [Sử dụng](#-sử-dụng)
- [Xuất Excel](#-xuất-excel)
- [Ảnh CCCD](#-ảnh-cccd)
- [Cấu trúc dữ liệu](#-cấu-trúc-dữ-liệu)
- [Xử lý sự cố](#-xử-lý-sự-cố)
- [Bảo mật](#-bảo-mật)
- [Lộ trình phát triển](#-lộ-trình-phát-triển)
- [Giấy phép](#-giấy-phép)

---

## ✨ Tính năng

### Quản lý cốt lõi

| Tính năng | Mô tả |
|-----------|-------|
| **Dashboard** | Tổng giá trị booking, thực thu, còn phải thu, dòng tiền ròng, công suất phòng, ADR, RevPAR, số lượt đặt |
| **Đặt lịch** | Thêm/sửa/xóa booking, khách, phòng, thời gian nhận/trả, số khách, trạng thái, nguồn, giá, dịch vụ, đã thu, còn thu |
| **Cảnh báo trùng lịch** | Tự động phát hiện khi chọn phòng + thời gian chồng với booking khác |
| **Lịch Gantt** | Hiển thị 60 ngày, thanh booking theo màu trạng thái, click để sửa |
| **Check-in/out** | Khách sắp đến, đang ở, sắp trả, quá giờ (cảnh báo đỏ) |
| **Tình trạng phòng** | Sẵn sàng / Cần dọn / Đang dọn / Bảo trì / Ngưng KD / Đang có khách + vệ sinh |
| **Dịch vụ** | Danh mục + cộng tự động vào booking |
| **Thu chi** | Thu, chi, cọc, OTA, hoàn tiền, công nợ tự tính |
| **Báo cáo** | Tổng hợp tháng, doanh thu theo phòng/nguồn, ADR, RevPAR, tỷ lệ hủy |
| **Nhà nguyên căn** | Hỗ trợ loại "Nhà nguyên căn", "Căn hộ" với sức chứa lớn |

### Mở rộng

| Tính năng | Mô tả |
|-----------|-------|
| **Xuất Excel** | Nhiều sheet, lịch theo khách, lịch theo phòng, bảng chéo 30 ngày, lịch riêng từng khách |
| **Google Sheets** | Đồng bộ đa người dùng tự động (kéo/đẩy), khóa đồng bộ, phát hiện thay đổi |
| **CCCD khách hàng** | Nhập số/ngày cấp/nơi cấp/hết hạn; chụp ảnh từ camera hoặc chọn file; nén tự động; upload Drive; lưu URL vào Sheet |
| **Sao lưu JSON** | Xuất/nhập toàn bộ dữ liệu cục bộ |
| **Khôi phục mẫu** | Xóa toàn bộ và khôi phục dữ liệu demo |

---

## 🏗 Kiến trúc
