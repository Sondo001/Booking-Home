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
┌─────────────────────────────────────────────┐
│ Trình duyệt (Client) │
│ ┌───────────────────────────────────────┐ │
│ │ index.html (HTML + CSS + JS thuần) │ │
│ │ - Quản lý dữ liệu localStorage │ │
│ │ - UI: Dashboard, Booking, Gantt... │ │
│ │ - Xuất Excel (SheetJS CDN) │ │
│ │ - Đồng bộ Google Sheets (fetch) │ │
│ └───────────────────────────────────────┘ │
└──────────────────┬──────────────────────────┘
│ HTTPS (text/plain, no preflight)
▼
┌─────────────────────────────────────────────┐
│ Google Apps Script (Backend) │
│ ┌───────────────────────────────────────┐ │
│ │ Code.gs │ │
│ │ - doGet / doPost / doOptions │ │
│ │ - syncAll, getAll, uploadIdCardImage │ │
│ │ - LockService (đồng bộ đa người dùng)│ │
│ └───────────────────────────────────────┘ │
└────────┬────────────────────────┬────────────┘
│ │
▼ ▼
┌─────────────────┐ ┌──────────────────────┐
│ Google Sheets │ │ Google Drive │
│ - Bookings │ │ - NhaViet_CCCD/ │
│ - Rooms │ │ - Ảnh CCCD (URL) │
│ - Transactions │ │ │
│ - Services │ │ │
└─────────────────┘ └──────────────────────┘

### Luồng dữ liệu

1. **Cục bộ**: Mọi thao tác ghi vào `localStorage` → hoạt động offline, không cần mạng.
2. **Đồng bộ**: Khi bật Google Sheets, dữ liệu tự động đẩy lên Sheet (khi lưu) và kéo về (định kỳ 15 giây).
3. **Ảnh CCCD**: Nén → upload lên Drive → URL lưu vào Sheet; ảnh không nằm trong `localStorage` lâu dài.

---

## 🚀 Cài đặt nhanh

### Yêu cầu

- Trình duyệt hiện đại (Chrome, Edge, Firefox, Safari).
- Không cần cài đặt server, không cần Node.js, không cần build.
- (Tùy chọn) Tài khoản Google để đồng bộ Sheets.

### Chạy ứng dụng

1. Tạo file `index.html` với toàn bộ mã frontend.
2. Mở bằng trình duyệt (double-click hoặc `file:///...`).
3. Ứng dụng chạy ngay với dữ liệu mẫu.

> **Lưu ý**: Nếu dùng `file://`, một số trình duyệt chặn `fetch` đến Google. Nên chạy qua local server đơn giản:
>
> ```bash
> # Python
> python -m http.server 8000
> # hoặc Node
> npx serve
> ```
>
> Sau đó mở `http://localhost:8000`.

---

## ☁️ Cấu hình Google Sheets

### Bước 1: Tạo Google Sheet

1. Mở [sheets.google.com](https://sheets.google.com) → tạo bảng tính mới.
2. Copy **Spreadsheet ID** từ URL:
https://docs.google.com/spreadsheets/d/1AbCd...XyZ/edit
                                      └──── ID ──┘

### Bước 2: Tạo Apps Script

1. Mở [script.google.com](https://script.google.com) → **New project**.
2. Dán toàn bộ `Code.gs`.
3. Thay `SHEET_ID` bằng ID vừa copy.
4. (Tùy chọn) Đặt `SECRET = 'mat-khau-cua-ban'`.

### Bước 3: Cấp quyền

Trong Apps Script Editor:

1. Chạy `testConnection()` → **Review permissions → Allow**.
2. Chạy `testDrive()` → cấp quyền Drive.

### Bước 4: Triển khai Web App

1. **Deploy → New deployment**.
2. Chọn **Web app**.
3. Cấu hình:
- **Execute as**: `Me`
- **Who has access**: `Anyone` ← **bắt buộc**
4. **Deploy** → copy URL kết thúc bằng `/exec`.

> ⚠️ Mỗi lần sửa `Code.gs` phải **Deploy → Manage deployments → Edit → New version → Deploy**.

### Bước 5: Kết nối trong app

1. Mở app → **Cài đặt**.
2. Dán URL `/exec` vào ô **Web App URL**.
3. Dán Secret (nếu có).
4. Chọn **Đồng bộ tự động = Bật**, chu kỳ **15 giây**.
5. Nhấn **Lưu cấu hình** → **Kiểm tra kết nối**.
6. Thấy 🟢 **Đã kết nối Sheets** là thành công.

### Bảng tính tự động

Khi đồng bộ lần đầu, các sheet sau được tạo tự động:

| Sheet | Nội dung |
|-------|----------|
| `Bookings` | Booking, khách, phòng, giá, CCCD (số + URL ảnh) |
| `Rooms` | Phòng, nhà nguyên căn, giá, trạng thái |
| `Transactions` | Giao dịch thu/chi |
| `Services` | Danh mục dịch vụ |

---

## 🖱 Sử dụng

### Thêm booking

1. **Đặt lịch → + Thêm booking**.
2. Điền: tên khách, SĐT, phòng, số khách, thời gian nhận/trả.
3. Chọn đơn vị tính (Giờ/Đêm/Ngày/Tuần/Tháng), giá.
4. Nhập thông tin CCCD (số, ngày cấp, nơi cấp, hết hạn).
5. Nhấn vào slot ảnh CCCD → chụp từ camera hoặc chọn file.
6. Thêm dịch vụ phát sinh (nếu có).
7. **Lưu booking**.

### Check-in / Check-out

- **Check-in/out** → danh sách khách sắp đến hôm nay.
- Nhấn **✅ Check-in** → trạng thái booking chuyển "Đang ở", phòng chuyển "Đang có khách".
- Nhấn **📤 Check-out** → trạng thái "Đã trả phòng", phòng chuyển "Cần dọn".

### Xem lịch Gantt

- **Lịch Gantt** → 60 ngày, cuộn ngang.
- Màu xanh dương: đã xác nhận / đặt trước.
- Màu xanh lá: đang ở.
- Màu vàng: chờ xác nhận.
- Click vào thanh booking để sửa.

### Quản lý thu chi

- **Thu chi → + Thêm giao dịch**.
- Chọn loại (Thu/Chi), danh mục, số tiền, ngày, booking liên quan.
- Công nợ tự động tính lại.

---

## 📊 Xuất Excel

| Nút | File xuất | Nội dung |
|-----|-----------|----------|
| **Dashboard → Xuất Excel tổng hợp** | `bao-cao-tong-hop-*.xlsx` | 11 sheet: Tổng hợp, Bookings, Công nợ, Phòng, Dịch vụ, Thu chi, DT phòng, DT nguồn, Lịch khách, Lịch phòng, Bảng chéo 30 ngày |
| **Đặt lịch → Xuất Excel** | `bookings-*.xlsx` | Danh sách booking theo filter hiện tại |
| **Đặt lịch → Lịch theo khách** | `lich-dat-phong-tat-ca-khach-*.xlsx` | Tất cả lịch gom theo khách |
| **Đặt lịch → Lịch theo phòng** | `lich-theo-phong-*.xlsx` | Mỗi phòng 1 sheet + bảng chéo |
| **Đặt lịch → 📅 (từng dòng)** | `lich-dat-phong-<khach>-*.xlsx` | Lịch riêng của khách đó |
| **Thu chi → Công nợ** | `cong-no-*.xlsx` | Danh sách công nợ |
| **Thu chi → Thu chi** | `thu-chi-*.xlsx` | Lịch sử giao dịch |
| **Phòng/Nhà → Xuất Excel** | `phong-nha-*.xlsx` | Danh sách phòng/nhà |
| **Báo cáo → Xuất báo cáo** | `bao-cao-*.xlsx` | Tổng hợp + Bookings tháng + DT phòng/nguồn |

### Đặc điểm

- Tự động giãn cột theo nội dung.
- Số tiền giữ nguyên dạng số (tính toán được trong Excel).
- Ngày giờ định dạng Việt Nam.
- Nhiều sheet trong 1 file cho báo cáo tổng hợp.
- Tên sheet ≤ 31 ký tự (giới hạn Excel).
- Xử lý hoàn toàn phía client, không cần server.

---

## 🪪 Ảnh CCCD

### Quy trình
Chọn ảnh / Chụp camera
│
▼
Nén bằng canvas (≤800px, JPEG 0.7)
│
▼
Upload lên Google Drive (thư mục NhaViet_CCCD)
│
▼
Nhận URL công khai
│
▼
Lưu URL vào localStorage + Google Sheets

### Trường dữ liệu

```javascript
idCard: {
  number: '001234567890',
  issueDate: '2021-05-10',
  issuePlace: 'Cục CSQLHC về TTXH',
  expiryDate: '2031-05-10',
  frontImageUrl: 'https://drive.google.com/uc?export=view&id=...',
  frontImageFileId: '1abc...',
  backImageUrl: '...',
  backImageFileId: '...',
  portraitImageUrl: '...',
  portraitImageFileId: '...'
}
