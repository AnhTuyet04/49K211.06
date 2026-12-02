# 49K211.06

# 🏨 DMS – Dormitory Management System

> **Hệ thống Quản lý Ký túc xá** – Ứng dụng web SPA quản lý phòng ở, sinh viên, hợp đồng, hóa đơn và báo cáo thống kê.

---

## 📋 Mục lục

- [Tổng quan](#tổng-quan)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cài đặt và chạy localhost](#cài-đặt-và-chạy-localhost)
- [Cấu hình database](#cấu-hình-database)
- [Các module chức năng](#các-module-chức-năng)
- [API Endpoints](#api-endpoints)

---

## Tổng quan

DMS là ứng dụng web **Single Page Application (SPA)** xây dựng theo mô hình client–server:

- **Backend**: Node.js + Express, kết nối SQL Server cục bộ.
- **Frontend**: HTML/CSS/JavaScript thuần, không dùng framework, toàn bộ điều hướng bằng JS.
- Một file HTML duy nhất (`DMSGroup6.html`) làm shell, các module JS inject nội dung vào `<main>` khi chuyển trang.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Runtime | Node.js |
| Backend framework | Express ^5.3.0 |
| Kết nối database | `mssql` ^12.8.3 (SQL Server) |
| CORS | `cors` ^2.8.6 |
| CSS framework | TailwindCSS (CDN) |
| Icon | Font Awesome 6.4 (CDN) |
| Fonts | Google Fonts – Inter, Bebas Neue, Courier Prime |
| Biểu đồ | Chart.js (CDN) |
| Xuất báo cáo | SheetJS / xlsx.js (CDN) |

---

## Cấu trúc thư mục

```
DMS/
├── README.md
├── .gitignore
└── DMS_Project/
    ├── DMSGroup6.html          ← Shell HTML duy nhất (layout, nav, modals)
    ├── style.css               ← CSS tùy chỉnh
    ├── server.js               ← Backend Express + toàn bộ REST API
    ├── package.json            ← Khai báo dependencies
    ├── js/
    │   ├── script.js           ← Router trung tâm, helpers dùng chung
    │   └── module/
    │       ├── Login.js        ← Đăng nhập / đăng xuất / đổi mật khẩu
    │       ├── TrangChu.js     ← Trang chủ (hero banner, thông báo, biểu mẫu)
    │       ├── Phong.js        ← Quản lý phòng
    │       ├── SinhVien.js     ← Quản lý sinh viên
    │       ├── HopDong.js      ← Quản lý hợp đồng
    │       ├── HoaDon.js       ← Quản lý hóa đơn
    │       └── BaoCaoThongKe.js← Báo cáo & thống kê
    └── files/
        ├── don-dang-ky-luu-tru.pdf
        ├── don-dang-ky-luu-tru.doc
        ├── don-xin-tam-vang.docx
        └── noi-quy-ktx-2026.pdf
```

---

## Cài đặt và chạy localhost

### Yêu cầu

- [Node.js](https://nodejs.org/) ≥ 18
- **SQL Server** đã cài đặt và đang chạy trên máy (xem phần [Cấu hình database](#cấu-hình-database))
- Kết nối internet (để tải CDN: Tailwind, Font Awesome, Chart.js)

### Bước 1 – Clone repo

```bash
git clone https://github.com/AnhTuyet04/49K211.06.git
cd 49K211.06/DMS_Project
```

### Bước 2 – Cài dependencies

```bash
npm install
```

> `package.json` đã có sẵn trong repo, lệnh này tự cài `express`, `mssql`, `cors`.

### Bước 3 – Cấu hình kết nối database

Mở file `server.js`, tìm đoạn `dbConfig` và sửa lại thông tin SQL Server của máy bạn:

```js
const dbConfig = {
    user: "sa",                          // ← tên đăng nhập SQL Server
    password: "admin2712",               // ← mật khẩu
    server: "DESKTOP-N41HMTC\\TUYET",   // ← tên máy\\tên instance SQL Server
    database: "DMS_Group6",              // ← tên database
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};
```

**Cách tìm tên server của bạn:** Mở SQL Server Management Studio (SSMS) → tên hiển thị ở ô *Server name* chính là giá trị cần điền vào `server`.

### Bước 4 – Khởi động server

```bash
node server.js
```

Nếu thành công, terminal sẽ hiển thị:

```
Server đang chạy tại http://localhost:3000
Kết nối SQL Server thành công
```

### Bước 5 – Mở ứng dụng

Mở trình duyệt và truy cập:

```
http://localhost:3000
```

---

## Cấu hình database

Database SQL Server cần có tên **`DMS_Group6`** với các bảng sau:

| Bảng | Các cột chính |
|---|---|
| `TaiKhoan` | MaTaiKhoan, Email, MatKhau, TenHienThi, SoDienThoai, VaiTro, LanDangNhapCuoi |
| `Phong` | TenPhong *(PK)*, Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu |
| `SinhVien` | MaSinhVien *(PK)*, HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, TenPhong *(FK)*, TrangThaiSinhVien, GhiChu |
| `HopDong` | MaHopDong *(PK)*, MaSinhVien *(FK)*, TenPhong *(FK)*, NgayBatDau, NgayKetThuc, TrangThaiHopDong, GhiChu |
| `LichSuHopDong` | MaLS *(auto)*, MaHopDong, MaSinhVien, HoTen, TenPhong, NgayBatDau, NgayKetThuc, TrangThaiHopDong, ThaoTac, ThoiDiem |
| `HoaDon` | MaHoaDon *(PK)*, TenPhong *(FK)*, NgayLap, Thang, Nam, TienPhong, SoDienCu, SoDienMoi, DonGiaDien, SoNuocCu, SoNuocMoi, DonGiaNuoc, TienDien\*, TienNuoc\*, TongTien\*, TrangThaiThanhToan |

> \* `TienDien`, `TienNuoc`, `TongTien` là **computed columns** – DB tự tính, không INSERT trực tiếp.

### Bật SQL Server cho phép kết nối TCP/IP

Nếu gặp lỗi kết nối, kiểm tra:

1. Mở **SQL Server Configuration Manager**.
2. Vào **SQL Server Network Configuration → Protocols for `<instance>`**.
3. Đảm bảo **TCP/IP** đang **Enabled**.
4. Khởi động lại SQL Server service.

---

## Các module chức năng

| Module | File | Chức năng |
|---|---|---|
| Đăng nhập | `Login.js` | Xác thực tài khoản, đổi mật khẩu, đăng xuất |
| Trang chủ | `TrangChu.js` | Hero banner, thông báo, biểu mẫu tải xuống |
| Quản lý Phòng | `Phong.js` | CRUD phòng, lọc, xem chi tiết, danh sách SV trong phòng |
| Quản lý Sinh viên | `SinhVien.js` | CRUD sinh viên, phân trang server-side, validation |
| Quản lý Hợp đồng | `HopDong.js` | Tạo/gia hạn/kết thúc hợp đồng, cảnh báo sắp hết hạn, lịch sử |
| Quản lý Hóa đơn | `HoaDon.js` | Tạo/thanh toán/in hóa đơn điện nước phòng |
| Báo cáo & Thống kê | `BaoCaoThongKe.js` | 4 biểu đồ Chart.js, xuất báo cáo Excel/In |

---

## API Endpoints

### Phòng

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/Phong` | Danh sách tất cả phòng |
| `POST` | `/api/Phong` | Thêm phòng mới |
| `PUT` | `/api/Phong/:roomName` | Cập nhật phòng |
| `GET` | `/api/SinhVien/Phong/:roomName` | Danh sách SV trong phòng |

### Sinh viên

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/sinhvien?page=&pageSize=&keyword=&status=` | Danh sách phân trang |
| `GET` | `/api/sinhvien/thongke` | Thống kê tổng/nam/nữ/đang ở |
| `GET` | `/api/sinhvien/chitiet/:mssv` | Chi tiết SV + hợp đồng gần nhất |
| `POST` | `/api/sinhvien` | Thêm sinh viên |
| `PUT` | `/api/sinhvien/:mssv` | Cập nhật sinh viên |

### Hợp đồng

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/HopDong` | Danh sách hợp đồng |
| `POST` | `/api/HopDong` | Tạo hợp đồng |
| `PUT` | `/api/HopDong/end/:id` | Kết thúc hợp đồng |
| `PUT` | `/api/HopDong/extend/:id` | Gia hạn hợp đồng |
| `POST` | `/api/history` | Ghi lịch sử |
| `GET` | `/api/history` | Xem lịch sử |

### Hóa đơn

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/HoaDon` | Danh sách hóa đơn |
| `POST` | `/api/HoaDon` | Tạo hóa đơn |
| `PUT` | `/api/HoaDon/:id` | Cập nhật hóa đơn |
| `PUT` | `/api/HoaDon/:id/thanhtoan` | Xác nhận thanh toán |

### Báo cáo

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/nam-co-du-lieu` | Các năm có dữ liệu hóa đơn |
| `GET` | `/api/doanhthu/:year` | Doanh thu theo tháng |
| `GET` | `/api/tyle-roi-bo/:year` | Tỷ lệ rời bỏ theo tháng |
| `GET` | `/api/gioi-tinh-sinh-vien` | Thống kê nam/nữ đang ở |
| `GET` | `/api/hopdong-het-han-theo-nam?year=` | HĐ hết hạn theo năm |

### Authentication

| Method | Endpoint | Mô tả |
|---|---|---|
| `POST` | `/api/login` | Đăng nhập |
| `POST` | `/api/change-password` | Đổi mật khẩu |
