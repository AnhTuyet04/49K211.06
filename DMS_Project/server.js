const express = require("express");
const cors = require("cors");
const sql = require("mssql");
const path = require("path");

let pool; // Khai báo pool toàn cục

/* ====================================================================================================================================================================
   KẾT NỐI DATABASE SQL SERVER
========================================================================================================== */
const dbConfig = {
    user: "sa",                          // ← tên đăng nhập SQL Server
    password: "admin2712",               // ← mật khẩu
    server: "DESKTOP-N41HMTC\\TUYET",   // ← tên máy\\tên instance SQL Server
    database: "DMS_Group6",              // ← tên database
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
}
sql.connect(dbConfig).then(p => { pool = p; console.log("Kết nối SQL Server thành công"); }).catch(err => console.log("Lỗi kết nối SQL Server:", err));

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Middleware kiểm tra pool còn sống không, tự reconnect nếu cần
app.use(async (req, res, next) => {
    if (!pool || !pool.connected) {
        try {
            pool = await sql.connect(dbConfig);
            console.log("Pool reconnected");
        } catch (e) {
            return res.status(503).json({ message: "Database không khả dụng, vui lòng thử lại" });
        }
    }
    next();
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "DMSGroup6.html"));
});


/* ==========================================================================================================
   SERVER RUN
========================================================================================================== */
const PORT = process.env.PORT || 3000;

async function connectDB() {
    try {
        pool = await sql.connect(dbConfig);
        console.log("Kết nối SQL Server thành công");

        pool.on('error', async (err) => {
            console.error("Pool lỗi, reconnect...", err.message);
            try { pool = await sql.connect(dbConfig); console.log("Reconnect thành công"); }
            catch (e) { console.error("Reconnect thất bại:", e.message); }
        });

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server đang chạy tại http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Lỗi kết nối database:", err.message);
        console.log("Thử lại sau 5 giây...");
        setTimeout(connectDB, 5000);
    }
}

connectDB();

/* ==========================================================================================================
   API: LẤY DANH SÁCH PHÒNG
   URL: http://localhost:3000/api/Phong
========================================================================================================== */

app.get("/api/Phong", async (req, res) => {
    try {

        const result = await pool.request().query(`
            SELECT
                TenPhong,
                Khu,
                LoaiPhong,
                SoSinhVienHienTai,
                SucChuaToiDa,
                TrangThaiPhong,
                GhiChu
            FROM Phong
        `);

        res.json(result.recordset);

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});


/* ==========================================================================================================
   API: LẤY SINH VIÊN THEO PHÒNG
   URL: http://localhost:3000/api/SinhVien/:roomName
========================================================================================================== */

app.get("/api/SinhVien/Phong/:roomName", async (req, res) => {
    try {

        const room = req.params.roomName;

        const result = await pool.request()
            .input("room", sql.NVarChar, room)
            .query("SELECT * FROM SinhVien WHERE TenPhong = @room");

        res.json(result.recordset);

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});


/* ====================================================================================================================================================================================================================
   THÊM PHÒNG MỚI
========================================================================================================== */
app.post("/api/Phong", async (req, res) => {
    try {

        const { TenPhong, Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu } = req.body;

        await pool.request()
            .input("TenPhong", sql.NVarChar, TenPhong)
            .input("Khu", sql.NVarChar, Khu)
            .input("LoaiPhong", sql.NVarChar, LoaiPhong)
            .input("SucChuaToiDa", sql.Int, SucChuaToiDa)
            .input("SoSinhVienHienTai", sql.Int, SoSinhVienHienTai)
            .input("TrangThaiPhong", sql.NVarChar, TrangThaiPhong)
            .input("GhiChu", sql.NVarChar, GhiChu)
            .query(`
            INSERT INTO Phong (TenPhong, Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu)
            VALUES (@TenPhong,@Khu,@LoaiPhong,@SucChuaToiDa,@SoSinhVienHienTai,@TrangThaiPhong,@GhiChu)
        `);

        res.send("Thêm phòng thành công");

    } catch (err) {

        console.error(err);
        res.status(500).send("Lỗi server");

    }
});

/* ==========================================================================================================
    CẬP NHẬT THÔNG TIN PHÒNG - BẢN CHUẨN SQL UNICODE
========================================================================================================== */
app.put("/api/Phong/:roomName", async (req, res) => {
    try {
        // 1. GIẢI MÃ roomName từ URL (Quan trọng cho tiếng Việt/khoảng trắng)
        const roomName = decodeURIComponent(req.params.roomName);

        const { Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu } = req.body;

        let loaiPhongClean = LoaiPhong?.trim();

        // 2. THỰC THI QUERY VỚI BIẾN result ĐÃ KHAI BÁO
        const result = await pool.request()
            .input("TenPhong", sql.NVarChar, roomName)
            .input("Khu", sql.NVarChar, Khu)
            .input("LoaiPhong", sql.NVarChar, loaiPhongClean)
            .input("SucChuaToiDa", sql.Int, SucChuaToiDa)
            .input("SoSinhVienHienTai", sql.Int, SoSinhVienHienTai)
            .input("TrangThaiPhong", sql.NVarChar, TrangThaiPhong)
            .input("GhiChu", sql.NVarChar, GhiChu)
            .query(`
                UPDATE Phong
                SET Khu = @Khu,
                    LoaiPhong = @LoaiPhong,
                    SucChuaToiDa = @SucChuaToiDa,
                    SoSinhVienHienTai = @SoSinhVienHienTai,
                    TrangThaiPhong = @TrangThaiPhong,
                    GhiChu = @GhiChu
                WHERE TenPhong = @TenPhong
            `);

        // 3. KIỂM TRA KẾT QUẢ CẬP NHẬT
        if (result.rowsAffected[0] === 0) {
            return res.status(404).send("Không tìm thấy phòng: " + roomName);
        }

        // 4. TRẢ VỀ TEXT (để khớp với await response.text() ở Frontend)
        res.send("Cập nhật phòng thành công");

    } catch (err) {
        // Ghi log lỗi thật sự ra Terminal để Debug

        console.log("--- CHI TIẾT LỖI TẠI SERVER ---");
        console.log("Message:", err.message);
        console.log("Dữ liệu nhận được từ FE:", req.body); // Xem chữ "Nữ" có bị lỗi ngay từ khi nhận không
        res.status(500).json({ error: err.message });
    }
});


//========================================================================================================
//hợp đồng

app.get("/api/HopDong", async (req, res) => {
    try {

        const result = await pool.request().query(`
            SELECT
                hd.MaHopDong,
                hd.MaSinhVien,
                sv.HoTen,
                hd.TenPhong,
                p.LoaiPhong,
                hd.NgayBatDau,
                hd.NgayKetThuc,
                hd.TrangThaiHopDong,
                hd.GhiChu
            FROM HopDong hd
            LEFT JOIN SinhVien sv ON hd.MaSinhVien = sv.MaSinhVien
            LEFT JOIN Phong p ON hd.TenPhong = p.TenPhong
        `);

        console.log("DATA HopDong:", result.recordset);

        res.json(result.recordset || []);

    } catch (err) {
        console.error("LỖI API /api/HopDong:", err);
        res.status(500).json({
            message: "Lỗi server khi lấy hợp đồng",
            error: err.message
        });
    }
});

app.post("/api/HopDong", async (req, res) => {
    try {
        const { MaSinhVien, TenPhong, NgayBatDau, NgayKetThuc, GhiChu } = req.body;

        const request = pool.request();

        // 1. LẤY SỐ LỚN NHẤT (CHỈ LẤY PHẦN SỐ)
        const resultMax = await request.query(`
            SELECT ISNULL(MAX(CAST(SUBSTRING(MaHopDong, 3, 10) AS INT)), 0) AS maxNumber
            FROM HopDong
        `);

        const maxNumber = resultMax.recordset[0].maxNumber;
        const nextNumber = maxNumber + 1;

        // 2. FORMAT THÀNH HD00001
        const newMaHD = "HD" + nextNumber.toString().padStart(5, "0");

        // 3. INSERT
        await pool.request()
            .input("MaHopDong", sql.NVarChar, newMaHD)
            .input("MaSinhVien", sql.NVarChar, MaSinhVien)
            .input("TenPhong", sql.NVarChar, TenPhong)
            .input("NgayBatDau", sql.Date, new Date(NgayBatDau))
            .input("NgayKetThuc", sql.Date, new Date(NgayKetThuc))
            .input("TrangThaiHopDong", sql.NVarChar, "Còn hiệu lực")
            .input("GhiChu", sql.NVarChar, GhiChu)
            .query(`
                INSERT INTO HopDong
                (MaHopDong, MaSinhVien, TenPhong, NgayBatDau, NgayKetThuc, TrangThaiHopDong, GhiChu)
                VALUES
                (@MaHopDong, @MaSinhVien, @TenPhong, @NgayBatDau, @NgayKetThuc, @TrangThaiHopDong, @GhiChu)
            `);

        res.json({
            message: "Tạo hợp đồng thành công",
            MaHopDong: newMaHD
        });

    } catch (err) {
        console.error("LỖI TẠO:", err);
        res.status(500).send(err.message);
    }
});

app.get("/api/SinhVienById/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.request()
            .input("MaSinhVien", sql.NVarChar, id)
            .query(`
                SELECT MaSinhVien, HoTen, TenPhong
                FROM SinhVien
                WHERE MaSinhVien = @MaSinhVien
            `);

        if (result.recordset.length === 0) {
            return res.json(null);
        }

        res.json(result.recordset[0]);

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});

// KẾT THÚC HỢP ĐỒNG (CẬP NHẬT TRẠNG THÁI)
app.put("/api/HopDong/end/:id", async (req, res) => {
    try {
        const id = decodeURIComponent(req.params.id || "").trim();
        console.log("=== API KẾT THÚC HỢP ĐỒNG ===");
        console.log("ID nhận từ client:", JSON.stringify(id));

        if (!id) {
            return res.status(400).send("ID không hợp lệ");
        }

        // Kiểm tra hợp đồng tồn tại trước
        const checkResult = await pool.request()
            .input("MaHopDong", sql.NVarChar(50), id)
            .query(`SELECT MaHopDong, TrangThaiHopDong FROM HopDong WHERE MaHopDong = @MaHopDong`);

        console.log("Tìm thấy:", checkResult.recordset);

        if (checkResult.recordset.length === 0) {
            return res.status(404).send("Không tìm thấy hợp đồng: " + id);
        }

        // Thực hiện update
        const result = await pool.request()
            .input("MaHopDong", sql.NVarChar(50), id)
            .query(`UPDATE HopDong SET TrangThaiHopDong = N'Đã kết thúc' WHERE MaHopDong = @MaHopDong`);

        console.log("Rows affected:", result.rowsAffected);

        // Verify sau update
        const verifyResult = await pool.request()
            .input("MaHopDong", sql.NVarChar(50), id)
            .query(`SELECT MaHopDong, TrangThaiHopDong FROM HopDong WHERE MaHopDong = @MaHopDong`);

        console.log("Sau update:", verifyResult.recordset);

        res.json({ message: "Kết thúc hợp đồng thành công", after: verifyResult.recordset[0] });
    } catch (err) {
        console.error("Lỗi API end HopDong:", err);
        res.status(500).send("Lỗi server: " + err.message);
    }
});

// LƯU LỊCH SỬ HỢP ĐỒNG (MỖI THAO TÁC GIAO DỊCH LIÊN QUAN ĐẾN HỢP ĐỒNG ĐỀU GỌI API NÀY ĐỂ LƯU VÀO BẢNG LỊCH SỬ)
app.post("/api/history", async (req, res) => {
    try {
        const {
            MaHopDong,
            MaSinhVien,
            HoTen,
            TenPhong,
            NgayBatDau,
            NgayKetThuc,
            TrangThaiHopDong,
            ThaoTac
        } = req.body;

        await pool.request()
            .input("MaHopDong", sql.NVarChar, MaHopDong)
            .input("MaSinhVien", sql.NVarChar, MaSinhVien)
            .input("HoTen", sql.NVarChar, HoTen)
            .input("TenPhong", sql.NVarChar, TenPhong)
            .input("NgayBatDau", sql.NVarChar, NgayBatDau)
            .input("NgayKetThuc", sql.NVarChar, NgayKetThuc)
            .input("TrangThaiHopDong", sql.NVarChar, TrangThaiHopDong)
            .input("ThaoTac", sql.NVarChar, ThaoTac)
            .query(`
                INSERT INTO LichSuHopDong
                (MaHopDong, MaSinhVien, HoTen, TenPhong, NgayBatDau, NgayKetThuc, TrangThaiHopDong, ThaoTac, ThoiDiem)
                VALUES
                (@MaHopDong, @MaSinhVien, @HoTen, @TenPhong, @NgayBatDau, @NgayKetThuc, @TrangThaiHopDong, @ThaoTac, GETDATE())
            `);

        res.send("OK");

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi lưu lịch sử");
    }
});

// LẤY LỊCH SỬ HỢP ĐỒNG
app.get("/api/history", async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT
                'LS' + RIGHT('00000' + CAST(MaLS AS VARCHAR), 5) AS MaLS,
                MaHopDong, MaSinhVien, HoTen, TenPhong,
                NgayBatDau, NgayKetThuc, TrangThaiHopDong, ThaoTac, ThoiDiem
            FROM LichSuHopDong
            ORDER BY ThoiDiem DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi load lịch sử");
    }
});

// GIA HẠN HỢP ĐỒNG (CẬP NHẬT NGÀY KẾT THÚC MỚI)
app.put("/api/HopDong/extend/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { NgayKetThuc } = req.body;

        if (!id || !NgayKetThuc) {
            return res.status(400).send("Thiếu dữ liệu");
        }

        const result = await pool.request()
            .input("MaHopDong", sql.NVarChar, id)
            .input("NgayKetThuc", sql.Date, new Date(NgayKetThuc))
            .query(`
                UPDATE HopDong
                SET NgayKetThuc = @NgayKetThuc
                WHERE MaHopDong = @MaHopDong
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).send("Không tìm thấy hợp đồng");
        }

        res.send("Gia hạn thành công");

    } catch (err) {
        console.error("LỖI GIA HẠN:", err);
        res.status(500).send(err.message);
    }
});

app.put("/api/HopDong/note/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { GhiChu } = req.body;
        await pool.request()
            .input("id", sql.NVarChar, id)
            .input("GhiChu", sql.NVarChar, GhiChu || "")
            .query(`UPDATE HopDong SET GhiChu = @GhiChu WHERE MaHopDong = @id`);
        res.send("OK");
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi update ghi chú");
    }
});

/* ==========================================================================================================
   TEST LOGIN (GET - mở trên trình duyệt)
========================================================================================================== */

app.get("/api/login", async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT MaTaiKhoan, Email, MatKhau, TenHienThi, SoDienThoai, VaiTro, LanDangNhapCuoi
            FROM TaiKhoan
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});


/* ==========================================================================================================
   API: LOGIN
   URL: http://localhost:3000/api/login
========================================================================================================== */

app.post("/api/login", async (req, res) => {
    try {
        const { Email, MatKhau } = req.body;

        if (!Email || !MatKhau) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ email và mật khẩu"
            });
        }

        const result = await pool.request()
            .input("Email", sql.NVarChar, Email)
            .input("MatKhau", sql.NVarChar, MatKhau)
            .query(`
                SELECT
                    MaTaiKhoan,
                    Email,
                    TenHienThi,
                    SoDienThoai,
                    VaiTro,
                    LanDangNhapCuoi
                FROM TaiKhoan
                WHERE Email = @Email AND MatKhau = @MatKhau
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Sai email hoặc mật khẩu"
            });
        }

        await pool.request()
            .input("Email", sql.NVarChar, Email)
            .query(`
                UPDATE TaiKhoan
                SET LanDangNhapCuoi = GETDATE()
                WHERE Email = @Email
            `);

        const user = result.recordset[0];

        res.status(200).json({
            success: true,
            message: "Đăng nhập thành công",
            user: {
                MaTaiKhoan: user.MaTaiKhoan,
                Email: user.Email,
                TenHienThi: user.TenHienThi,
                SoDienThoai: user.SoDienThoai,
                VaiTro: user.VaiTro,
                LanDangNhapCuoi: user.LanDangNhapCuoi
            }
        });

    } catch (err) {
        console.error("Lỗi login:", err);
        res.status(500).json({
            success: false,
            message: "Lỗi server"
        });
    }
});


/* ====================================================================================================================================================================================================================
   API: ĐỔI MẬT KHẨU
==================================================================================================================================================================================================================== */

app.post("/api/change-password", async (req, res) => {
    try {

        console.log("DATA FE GUI LEN:", req.body);

        const { MaTaiKhoan, MatKhauHienTai, MatKhauMoi } = req.body;

        if (!MaTaiKhoan || !MatKhauHienTai || !MatKhauMoi) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        // kiểm tra mật khẩu hiện tại
        const checkUser = await pool.request()
            .input("MaTaiKhoan", sql.Int, Number(MaTaiKhoan))
            .input("MatKhauHienTai", sql.VarChar(255), MatKhauHienTai)
            .query(`
                SELECT MaTaiKhoan
                FROM TaiKhoan
                WHERE MaTaiKhoan = @MaTaiKhoan
                  AND MatKhau = @MatKhauHienTai
            `);

        if (checkUser.recordset.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu hiện tại không đúng"
            });
        }

        // cập nhật mật khẩu mới
        await pool.request()
            .input("MaTaiKhoan", sql.Int, Number(MaTaiKhoan))
            .input("MatKhauMoi", sql.VarChar(255), MatKhauMoi)
            .query(`
                UPDATE TaiKhoan
                SET MatKhau = @MatKhauMoi
                WHERE MaTaiKhoan = @MaTaiKhoan
            `);

        res.json({
            success: true,
            message: "Đổi mật khẩu thành công"
        });

    } catch (err) {
        console.error("LỖI ĐỔI MẬT KHẨU:", err);
        res.status(500).json({
            success: false,
            message: "Lỗi server"
        });
    }
});


// TEST API ĐỔI MẬT KHẨU (GET - mở trên trình duyệt, truyền tham số qua URL)
app.get("/api/change-password", async (req, res) => {
    try {
        const { MaTaiKhoan, MatKhauMoi } = req.query;

        if (!MaTaiKhoan || !MatKhauMoi) {
            return res.send("Thiếu tham số");
        }

        await pool.request()
            .input("MaTaiKhoan", sql.Int, MaTaiKhoan)
            .input("MatKhauMoi", sql.NVarChar, MatKhauMoi)
            .query(`
                UPDATE TaiKhoan
                SET MatKhau = @MatKhauMoi
                WHERE MaTaiKhoan = @MaTaiKhoan
            `);

        res.send("Đổi mật khẩu thành công (GET)");

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});


/* ================================================================================================================
   MODULE: BÁO CÁO & THỐNG KÊ (FRONTEND)
   Sửa đổi: Lấy dữ liệu thật từ SQL và vẽ biểu đồ hoàn chỉnh
   ================================================================================================================ */




// API: Lấy danh sách năm có dữ liệu hóa đơn
app.get("/api/nam-co-du-lieu", async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT DISTINCT YEAR(NgayLap) AS Nam
            FROM HoaDon
            ORDER BY Nam DESC
        `);
        const years = result.recordset.map(r => r.Nam);
        res.json(years);
    } catch (err) {
        console.error("Lỗi API /api/nam-co-du-lieu:", err);
        res.status(500).json({ error: err.message });
    }
});




//API: DOANH THU THEO THÁNG (DÙNG CHO BIỂU ĐỒ)
app.get("/api/doanhthu/:year", async (req, res) => {
    try {
        const year = parseInt(req.params.year, 10);




        if (isNaN(year)) {
            return res.status(400).json({ error: "Năm không hợp lệ" });
        }




        const result = await pool.request()
            .input("year", sql.Int, year)
            .query(`
                SELECT
                    MONTH(NgayLap) AS Thang,
                    ISNULL(SUM(TienPhong), 0) AS TongTienPhong,
                    ISNULL(SUM(TienDien + TienNuoc), 0) AS TongTienDienNuoc
                FROM HoaDon
                WHERE YEAR(NgayLap) = @year
                GROUP BY MONTH(NgayLap)
                ORDER BY MONTH(NgayLap)
            `);




        const phong = Array(12).fill(0);
        const dienNuoc = Array(12).fill(0);




        result.recordset.forEach(row => {
            const index = row.Thang - 1;
            phong[index] = Number(row.TongTienPhong) || 0;
            dienNuoc[index] = Number(row.TongTienDienNuoc) || 0;
        });




        res.json({
            year,
            phong,
            dienNuoc
        });
    } catch (err) {
        console.error("Lỗi doanh thu:", err);
        res.status(500).json({ error: err.message });
    }
});




//   API: TỶ LỆ RỜI BỎ THEO THÁNG (DÙNG CHO BIỂU ĐỒ)
app.get("/api/tyle-roi-bo/:year", async (req, res) => {
    try {
        const year = parseInt(req.params.year, 10);




        if (isNaN(year)) {
            return res.status(400).json({ error: "Năm không hợp lệ" });
        }




        const result = await pool.request()
            .input("year", sql.Int, year)
            .query(`
            ;WITH Thang AS (
                SELECT 1 AS Thang UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL
                SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL
                SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL
                SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
            )
            SELECT
                t.Thang,
                ISNULL(roi.SoRoiBo, 0) AS SoRoiBo,
                CASE
                    WHEN tong.TongHD = 0 THEN 0
                    ELSE ROUND(ISNULL(roi.SoRoiBo, 0) * 100.0 / tong.TongHD, 0)
                END AS TyLeRoiBo
            FROM Thang t
            LEFT JOIN (
                SELECT
                    MONTH(NgayKetThuc) AS Thang,
                    COUNT(*) AS SoRoiBo
                FROM HopDong
                WHERE YEAR(NgayKetThuc) = @year
                GROUP BY MONTH(NgayKetThuc)
            ) roi ON t.Thang = roi.Thang
            CROSS JOIN (
                SELECT COUNT(*) AS TongHD FROM HopDong
            ) tong
            ORDER BY t.Thang
        `)




        const tyLeRoiBo = Array(12).fill(0);




        result.recordset.forEach(row => {
            tyLeRoiBo[row.Thang - 1] = Number(row.TyLeRoiBo) || 0;
        });




        res.json({
            year,
            tyLeRoiBo
        });
    } catch (err) {
        console.error("Lỗi API tỷ lệ rời bỏ:", err);
        res.status(500).json({ error: err.message });
    }
});




/// API: Thống kê giới tính sinh viên (Dùng cho biểu đồ)
app.get("/api/gioi-tinh-sinh-vien", async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT
                GioiTinh,
                COUNT(*) AS SoLuong
            FROM SinhVien
            WHERE TrangThaiSinhVien = N'Đang ở'
            GROUP BY GioiTinh
        `);




        let nam = 0;
        let nu = 0;




        result.recordset.forEach(row => {
            const gioiTinh = String(row.GioiTinh || "").trim().toLowerCase();
            if (gioiTinh === "nam") {
                nam = Number(row.SoLuong) || 0;
            } else if (gioiTinh === "nữ" || gioiTinh === "nu") {
                nu = Number(row.SoLuong) || 0;
            }
        });




        res.json({
            nam,
            nu
        });
    } catch (err) {
        console.error("Lỗi API giới tính sinh viên:", err);
        res.status(500).json({ error: err.message });
    }
});

// API: Thống kê sinh viên theo năm (dựa vào hợp đồng có hiệu lực trong năm đó)
app.get("/api/thongke-sv-theo-nam/:year", async (req, res) => {
    try {
        const year = parseInt(req.params.year, 10);
        if (isNaN(year)) return res.status(400).json({ error: "Năm không hợp lệ" });

        const result = await pool.request()
            .input("year", sql.Int, year)
            .query(`
                SELECT
                    sv.GioiTinh,
                    p.LoaiPhong,
                    COUNT(DISTINCT hd.MaSinhVien) AS SoLuong
                FROM HopDong hd
                JOIN SinhVien sv ON sv.MaSinhVien = hd.MaSinhVien
                JOIN Phong p ON p.TenPhong = hd.TenPhong
                WHERE YEAR(hd.NgayBatDau) <= @year
                  AND YEAR(hd.NgayKetThuc) >= @year
                GROUP BY sv.GioiTinh, p.LoaiPhong
            `);

        let nam = 0, nu = 0, namCap = 0, nuCap = 0;

        result.recordset.forEach(row => {
            const gt = String(row.GioiTinh || "").trim().toLowerCase();
            const loai = String(row.LoaiPhong || "").trim().toLowerCase();
            const sl = Number(row.SoLuong) || 0;
            if (gt === "nam") nam += sl;
            else if (gt === "nữ" || gt === "nu") nu += sl;
        });

        // Lấy sức chứa phòng theo loại
        const capResult = await pool.request().query(`
            SELECT LoaiPhong, SUM(SucChuaToiDa) AS TongSucChua
            FROM Phong GROUP BY LoaiPhong
        `);
        capResult.recordset.forEach(row => {
            const loai = String(row.LoaiPhong || "").trim().toLowerCase();
            if (loai === "nam") namCap = Number(row.TongSucChua) || 0;
            else if (loai === "nữ" || loai === "nu") nuCap = Number(row.TongSucChua) || 0;
        });

        res.json({ nam, nu, namCap, nuCap, tongSV: nam + nu });
    } catch (err) {
        console.error("Lỗi API thống kê SV theo năm:", err);
        res.status(500).json({ error: err.message });
    }
});







// API: Hợp đồng hết hạn theo năm cụ thể
app.get("/api/hopdong-het-han-theo-nam", async (req, res) => {
    try {
        const year = parseInt(req.query.year, 10);
        if (isNaN(year)) return res.status(400).json({ error: "Năm không hợp lệ" });




        const result = await pool.request()
            .input("year", sql.Int, year)
            .query(`
                SELECT
                    hd.MaHopDong,
                    hd.MaSinhVien,
                    sv.HoTen,
                    hd.TenPhong,
                    hd.NgayKetThuc,
                    DATEDIFF(DAY, CAST(GETDATE() AS DATE), CAST(hd.NgayKetThuc AS DATE)) AS ConLai
                FROM HopDong hd
                LEFT JOIN SinhVien sv ON sv.MaSinhVien = hd.MaSinhVien
                WHERE YEAR(hd.NgayKetThuc) = @year
                  AND (hd.TrangThaiHopDong IS NULL OR hd.TrangThaiHopDong NOT IN (N'Đã kết thúc'))
                ORDER BY hd.NgayKetThuc ASC
            `);




        res.json(result.recordset);
    } catch (err) {
        console.error("Lỗi API /api/hopdong-het-han-theo-nam:", err);
        res.status(500).json({ error: err.message });
    }
});




/* ===============================================================================================================
   API: THỐNG KÊ SINH VIÊN
   URL: http://localhost:3000/api/sinhvien/thongke
=============================================================================================================== */
app.get("/api/sinhvien/thongke", async (req, res) => {
    try {
        if (!pool) {
            return res.status(500).json({ message: "Lỗi kết nối" });
        }


        const { recordset } = await pool.request().query(`
            SELECT
                COUNT(*) AS tongSinhVien,
                SUM(CASE WHEN GioiTinh = N'Nam' THEN 1 ELSE 0 END) AS tongNam,
                SUM(CASE WHEN GioiTinh IN (N'Nữ', N'Nu') THEN 1 ELSE 0 END) AS tongNu,
                SUM(CASE WHEN TrangThaiSinhVien = N'Đang ở' THEN 1 ELSE 0 END) AS dangO
            FROM SinhVien
        `);

        const stats = recordset?.[0] || {};

        res.json({
            tongSinhVien: Number(stats.tongSinhVien) || 0,
            tongNam: Number(stats.tongNam) || 0,
            tongNu: Number(stats.tongNu) || 0,
            dangO: Number(stats.dangO) || 0
        });
    } catch (err) {
        console.error("Lỗi API thống kê:", err);
        res.status(500).json({ message: "Lỗi Server", error: err.message });
    }
});

/* ===============================================================================================================
   API: LẤY DANH SÁCH SINH VIÊN (PHÂN TRANG)
   URL: http://localhost:3000/api/sinhvien?page=1&pageSize=10
=============================================================================================================== */
app.get("/api/sinhvien", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const keyword = (req.query.keyword || "").trim();
        const status = (req.query.status || "").trim();

        const offset = (page - 1) * pageSize;

        let whereClause = "WHERE 1=1";

        if (keyword) {
            whereClause += `
                AND (
                    MaSinhVien LIKE @keyword OR
                    HoTen LIKE @keyword OR
                    TenPhong LIKE @keyword
                )
            `;
        }

        if (status) {
            whereClause += ` AND TrangThaiSinhVien = @status`;
        }

        const countRequest = pool.request();
        if (keyword) countRequest.input("keyword", sql.NVarChar, `%${keyword}%`);
        if (status) countRequest.input("status", sql.NVarChar, status);

        const countResult = await countRequest.query(`
            SELECT COUNT(*) AS total
            FROM SinhVien
            ${whereClause}
        `);

        const total = countResult.recordset[0].total;

        const dataRequest = pool.request();
        if (keyword) dataRequest.input("keyword", sql.NVarChar, `%${keyword}%`);
        if (status) dataRequest.input("status", sql.NVarChar, status);
        dataRequest.input("offset", sql.Int, offset);
        dataRequest.input("pageSize", sql.Int, pageSize);

        const result = await dataRequest.query(`
            SELECT *
            FROM SinhVien
            ${whereClause}
            ORDER BY MaSinhVien
            OFFSET @offset ROWS
            FETCH NEXT @pageSize ROWS ONLY
        `);
        res.json({
            data: result.recordset,
            total: total,
            page: page,
            pageSize: pageSize,
            totalPages: Math.ceil(total / pageSize)
        });

    } catch (err) {
        console.error("Lỗi API sinh viên:", err);
        res.status(500).json({
            message: "Lỗi server"
        });
    }
});


// ====================================================================================================================
// API: THÊM SINH VIÊN
// ====================================================================================================================
app.post("/api/sinhvien", async (req, res) => {
    try {
        const {
            MaSinhVien,
            HoTen,
            NgaySinh,
            GioiTinh,
            SoDienThoai,
            Email,
            DiaChi,
            TenPhong,
            TrangThaiSinhVien,
            GhiChu
        } = req.body;

        // Validate
        if (!MaSinhVien || !HoTen) {
            return res.status(400).json({
                message: "Thiếu mã sinh viên hoặc tên"
            });
        }

        await pool.request()
            .input("MaSinhVien", sql.NVarChar, MaSinhVien)
            .input("HoTen", sql.NVarChar, HoTen)
            .input("NgaySinh", sql.Date, NgaySinh ? new Date(NgaySinh) : null)
            .input("GioiTinh", sql.NVarChar, GioiTinh)
            .input("SoDienThoai", sql.NVarChar, SoDienThoai)
            .input("Email", sql.NVarChar, Email)
            .input("DiaChi", sql.NVarChar, DiaChi || "")
            .input("TenPhong", sql.NVarChar, TenPhong)
            .input("TrangThaiSinhVien", sql.NVarChar, TrangThaiSinhVien || "Đang ở")
            .input("GhiChu", sql.NVarChar, GhiChu || "")
            .query(`
                INSERT INTO SinhVien
                (MaSinhVien, HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, TenPhong, TrangThaiSinhVien, GhiChu)
                VALUES
                (@MaSinhVien, @HoTen, @NgaySinh, @GioiTinh, @SoDienThoai, @Email, @DiaChi, @TenPhong, @TrangThaiSinhVien, @GhiChu)
            `);

        res.json({ message: "Thêm sinh viên thành công" });

    } catch (err) {
        console.error("Lỗi thêm sinh viên:", err);
        res.status(500).json({ message: "Lỗi server: " + err.message });
    }
});


// ====================================================================================================================
// API: CẬP NHẬT SINH VIÊN
// ====================================================================================================================
app.put("/api/sinhvien/:mssv", async (req, res) => {
    try {
        const oldMssv = req.params.mssv;

        const {
            mssv,
            hoTen,
            ngaySinh,
            gioiTinh,
            soDienThoai,
            email,
            diaChi,
            tenPhong,
            trangThaiSinhVien,
            ghiChu
        } = req.body;

        if (!mssv || !hoTen || !ngaySinh || !gioiTinh || !soDienThoai || !email || !tenPhong) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin bắt buộc"
            });
        }

        const checkDuplicate = await pool.request()
            .input("mssv", sql.NVarChar, mssv)
            .input("oldMssv", sql.NVarChar, oldMssv)
            .query(`
                SELECT COUNT(*) AS total
                FROM SinhVien
                WHERE MaSinhVien = @mssv AND MaSinhVien <> @oldMssv
            `);

        if (checkDuplicate.recordset[0].total > 0) {
            return res.status(400).json({
                message: "Mã số sinh viên đã tồn tại"
            });
        }

        const result = await pool.request()
            .input("oldMssv", sql.NVarChar, oldMssv)
            .input("mssv", sql.NVarChar, mssv)
            .input("hoTen", sql.NVarChar, hoTen)
            .input("ngaySinh", sql.Date, ngaySinh)
            .input("gioiTinh", sql.NVarChar, gioiTinh)
            .input("soDienThoai", sql.VarChar, soDienThoai)
            .input("email", sql.VarChar, email)
            .input("diaChi", sql.NVarChar, diaChi || "")
            .input("tenPhong", sql.NVarChar, tenPhong)
            .input("trangThaiSinhVien", sql.NVarChar, trangThaiSinhVien)
            .input("ghiChu", sql.NVarChar, ghiChu || "")
            .query(`
                UPDATE SinhVien
                SET
                    MaSinhVien = @mssv,
                    HoTen = @hoTen,
                    NgaySinh = @ngaySinh,
                    GioiTinh = @gioiTinh,
                    SoDienThoai = @soDienThoai,
                    Email = @email,
                    DiaChi = @diaChi,
                    TenPhong = @tenPhong,
                    TrangThaiSinhVien = @trangThaiSinhVien,
                    GhiChu = @ghiChu
                WHERE MaSinhVien = @oldMssv
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Không tìm thấy sinh viên cần cập nhật"
            });
        }

        res.json({
            message: "Cập nhật sinh viên thành công"
        });

    } catch (err) {
        console.error("Lỗi cập nhật sinh viên:", err);
        res.status(500).json({
            message: err.message || "Lỗi server"
        });
    }
});


// ====================================================================================================================
// API: CHI TIẾT 1 SINH VIÊN + HỢP ĐỒNG
// URL: http://localhost:3000/api/sinhvien/chitiet/:mssv
// ====================================================================================================================
app.get("/api/sinhvien/chitiet/:mssv", async (req, res) => {
    try {
        const mssv = req.params.mssv;

        const studentResult = await pool.request()
            .input("mssv", sql.NVarChar, mssv)
            .query(`
                SELECT TOP 1
                    MaSinhVien,
                    HoTen,
                    NgaySinh,
                    GioiTinh,
                    SoDienThoai,
                    Email,
                    DiaChi,
                    TenPhong,
                    TrangThaiSinhVien,
                    GhiChu
                FROM SinhVien
                WHERE MaSinhVien = @mssv
            `);

        if (studentResult.recordset.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy sinh viên"
            });
        }

        const contractResult = await pool.request()
            .input("mssv", sql.NVarChar, mssv)
            .query(`
                SELECT TOP 1
                    MaHopDong,
                    MaSinhVien,
                    TenPhong,
                    NgayBatDau,
                    NgayKetThuc,
                    TrangThaiHopDong,
                    GhiChu
                FROM HopDong
                WHERE MaSinhVien = @mssv
                ORDER BY NgayBatDau DESC
            `);

        res.json({
            student: studentResult.recordset[0],
            contract: contractResult.recordset[0] || null
        });

    } catch (err) {
        console.error("Lỗi API chi tiết sinh viên:", err);
        res.status(500).json({
            message: err.message || "Lỗi server"
        });
    }
});


/* ==========================================================================================================
   API: LẤY DANH SÁCH HÓA ĐƠN (Khớp UI 100%)
   Thứ tự: Mã HD -> Tên Phòng -> Loại Phòng -> CS Điện -> CS Nước -> Tổng Tiền -> Trạng Thái
========================================================================================================== */
app.get("/api/HoaDon", async (req, res) => {
    try {
        let result;
        try {
            result = await pool.request().query(`
                SELECT
                    MaHoaDon              AS id,
                    TenPhong              AS tenPhong,
                    MONTH(NgayLap)        AS thang,
                    YEAR(NgayLap)         AS nam,
                    NgayLap               AS ngayLap,
                    ISNULL(TongTien, 0)   AS tongTien,
                    TrangThaiThanhToan    AS trangThai,
                    ISNULL(TienPhong, 0)  AS TienPhong,
                    ISNULL(TienDien, 0)   AS TienDien,
                    ISNULL(TienNuoc, 0)   AS TienNuoc,
                    ISNULL(SoDienCu, 0)   AS SoDienCu,
                    ISNULL(SoDienMoi, 0)  AS SoDienMoi,
                    ISNULL(SoNuocCu, 0)   AS SoNuocCu,
                    ISNULL(SoNuocMoi, 0)  AS SoNuocMoi
                FROM HoaDon
                ORDER BY
                    Nam DESC,
                    Thang DESC,
                    TRY_CAST(RIGHT(MaHoaDon, CHARINDEX('_', REVERSE(MaHoaDon)) - 1) AS INT);
            `);
        } catch (e1) {
            console.warn("Query HoaDon lỗi:", e1.message, "- fallback SELECT *");
            result = await pool.request().query(`SELECT * FROM HoaDon ORDER BY NgayLap DESC`);
            result.recordset = result.recordset.map(r => ({
                id:        r.MaHoaDon,
                tenPhong:  r.TenPhong,
                thang:     r.Thang || (r.NgayLap ? new Date(r.NgayLap).getMonth() + 1 : null),
                nam:       r.Nam   || (r.NgayLap ? new Date(r.NgayLap).getFullYear() : null),
                ngayLap:   r.NgayLap,
                tongTien:  r.TongTien  || 0,
                trangThai: r.TrangThaiThanhToan,
                TienPhong: r.TienPhong || 0,
                TienDien:  r.TienDien  || 0,
                TienNuoc:  r.TienNuoc  || 0,
                SoDienCu:  r.SoDienCu  || 0,
                SoDienMoi: r.SoDienMoi || 0,
                SoNuocCu:  r.SoNuocCu  || 0,
                SoNuocMoi: r.SoNuocMoi || 0,
            }));
        }
        // Map trangThai về giá trị chuẩn cho UI
        const mapTrangThai = t => (t === 'Đã thanh toán' || t === 'Chưa thanh toán') ? t : (t || '');

        result.recordset = result.recordset.map(r => ({
            ...r,
            trangThai: mapTrangThai(r.trangThai || r.TrangThaiThanhToan),
        }));

        res.json(result.recordset);
    } catch (err) {
        console.error("Lỗi lấy danh sách hóa đơn:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// Lấy 1 hóa đơn theo mã
app.get("/api/HoaDon/:id", async (req, res) => {
    try {
        const id = decodeURIComponent(req.params.id);
        const result = await pool.request()
            .input("id", sql.NVarChar, id)
            .query(`
                SELECT hd.*, sv.HoTen
                FROM HoaDon hd
                LEFT JOIN SinhVien sv ON sv.MaSinhVien = hd.MaSinhVien
                WHERE hd.MaHoaDon = @id
            `);
        if (result.recordset.length === 0) return res.status(404).json({ message: "Không tìm thấy" });
        const r = result.recordset[0];
        const mapTT = t => (t === 'Đã thanh toán' || t === 'Chưa thanh toán') ? t : (t || '');
        res.json({
            id: r.MaHoaDon,
            maSV: r.MaSinhVien,
            hoTen: r.HoTen,
            tenPhong: r.TenPhong,
            ngayLap: r.NgayLap,
            tienPhong: r.TienPhong,
            tienDien: r.TienDien,
            tienNuoc: r.TienNuoc,
            tongTien: r.TongTien,
            trangThai: mapTT(r.TrangThaiThanhToan),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Cập nhật hóa đơn
app.put("/api/HoaDon/:id", async (req, res) => {
    try {
        const id = decodeURIComponent(req.params.id);
        const { ngayLap, tienPhong, SoDienCu, SoDienMoi, SoNuocCu, SoNuocMoi } = req.body;

        const soDienTieuThu = (SoDienMoi || 0) - (SoDienCu || 0);
        const soNuocTieuThu = (SoNuocMoi || 0) - (SoNuocCu || 0);
        // Giữ nguyên đơn giá cũ nếu không đổi, mặc định 3500/15000
        const donGiaDien = 3500;
        const donGiaNuoc = 15000;

        const result = await pool.request()
            .input("id",          sql.NVarChar,      id)
            .input("NgayLap",     sql.Date,          ngayLap ? new Date(ngayLap) : new Date())
            .input("TienPhong",   sql.Decimal(18,0), tienPhong  || 0)
            .input("SoDienCu",    sql.Int,           SoDienCu   || 0)
            .input("SoDienMoi",   sql.Int,           SoDienMoi  || 0)
            .input("DonGiaDien",  sql.Decimal(18,0), donGiaDien)
            .input("SoNuocCu",    sql.Int,           SoNuocCu   || 0)
            .input("SoNuocMoi",   sql.Int,           SoNuocMoi  || 0)
            .input("DonGiaNuoc",  sql.Decimal(18,0), donGiaNuoc)
            .query(`
                UPDATE HoaDon
                SET NgayLap    = @NgayLap,
                    TienPhong  = @TienPhong,
                    SoDienCu   = @SoDienCu,
                    SoDienMoi  = @SoDienMoi,
                    DonGiaDien = @DonGiaDien,
                    SoNuocCu   = @SoNuocCu,
                    SoNuocMoi  = @SoNuocMoi,
                    DonGiaNuoc = @DonGiaNuoc
                WHERE MaHoaDon = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy hóa đơn: " + id });
        }

        res.json({ message: "Cập nhật hóa đơn thành công" });
    } catch (err) {
        console.error("Lỗi cập nhật hóa đơn:", err);
        res.status(500).json({ message: err.message });
    }
});

// Thanh toán hóa đơn
app.put("/api/HoaDon/:id/thanhtoan", async (req, res) => {
    try {
        const id = decodeURIComponent(req.params.id);
        const { trangThai, phuongThuc, ghiChu } = req.body;
        const trangThaiDB = (trangThai === 'Đã thanh toán' || trangThai === 'Chưa thanh toán')
            ? trangThai
            : 'Đã thanh toán';

        const result = await pool.request()
            .input("id", sql.NVarChar, id)
            .input("trangThai", sql.NVarChar, trangThaiDB)
            .query(`
                UPDATE HoaDon
                SET TrangThaiThanhToan = @trangThai
                WHERE MaHoaDon = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy hóa đơn: " + id });
        }

        res.json({ message: "Thanh toán thành công" });
    } catch (err) {
        console.error("Lỗi thanh toán:", err);
        res.status(500).json({ message: err.message });
    }
});

// Thêm hóa đơn mới
app.post("/api/HoaDon", async (req, res) => {
    try {
        const { MaHoaDon, TenPhong, NgayLap, Thang, Nam, TienPhong, TienDien, TienNuoc, TongTien,
                SoDienCu, SoDienMoi, SoNuocCu, SoNuocMoi, TrangThaiThanhToan } = req.body;

        if (!MaHoaDon) {
            return res.status(400).json({ message: "MaHoaDon không được để trống!" });
        }

        const ngayLapDate = NgayLap ? new Date(NgayLap) : new Date();
        // Ưu tiên dùng Thang/Nam từ client (dropdown), fallback về NgayLap
        const thang = Thang || (ngayLapDate.getMonth() + 1);
        const nam   = Nam   || ngayLapDate.getFullYear();

        // TienDien/TienNuoc/TongTien là computed columns, không INSERT trực tiếp.
        // Cần truyền DonGiaDien và DonGiaNuoc để DB tự tính.
        const soDienTieuThu = (SoDienMoi || 0) - (SoDienCu || 0);
        const soNuocTieuThu = (SoNuocMoi || 0) - (SoNuocCu || 0);
        const donGiaDien = soDienTieuThu > 0 ? Math.round((TienDien || 0) / soDienTieuThu) : 3500;
        const donGiaNuoc = soNuocTieuThu > 0 ? Math.round((TienNuoc || 0) / soNuocTieuThu) : 15000;

        // DB CHECK constraint chỉ chấp nhận N'Đã thanh toán' hoặc N'Chưa thanh toán'
        const trangThaiDB = (TrangThaiThanhToan === 'Đã thanh toán' || TrangThaiThanhToan === 'Chưa thanh toán')
            ? TrangThaiThanhToan
            : 'Chưa thanh toán';

        await pool.request()
            .input("MaHoaDon",           sql.NVarChar,      MaHoaDon)
            .input("TenPhong",           sql.NVarChar,      TenPhong)
            .input("NgayLap",            sql.Date,          ngayLapDate)
            .input("Thang",              sql.Int,           thang)
            .input("Nam",                sql.Int,           nam)
            .input("TienPhong",          sql.Decimal(18,0), TienPhong  || 0)
            .input("SoDienCu",           sql.Int,           SoDienCu   || 0)
            .input("SoDienMoi",          sql.Int,           SoDienMoi  || 0)
            .input("DonGiaDien",         sql.Decimal(18,0), donGiaDien)
            .input("SoNuocCu",           sql.Int,           SoNuocCu   || 0)
            .input("SoNuocMoi",          sql.Int,           SoNuocMoi  || 0)
            .input("DonGiaNuoc",         sql.Decimal(18,0), donGiaNuoc)
            .input("TrangThaiThanhToan", sql.NVarChar,      trangThaiDB)
            .query(`
                INSERT INTO HoaDon
                    (MaHoaDon, TenPhong, NgayLap, Thang, Nam,
                     TienPhong, SoDienCu, SoDienMoi, DonGiaDien,
                     SoNuocCu, SoNuocMoi, DonGiaNuoc, TrangThaiThanhToan)
                VALUES
                    (@MaHoaDon, @TenPhong, @NgayLap, @Thang, @Nam,
                     @TienPhong, @SoDienCu, @SoDienMoi, @DonGiaDien,
                     @SoNuocCu, @SoNuocMoi, @DonGiaNuoc, @TrangThaiThanhToan)
            `);

        res.json({ message: "Tạo hóa đơn thành công" });
    } catch (err) {
        console.error("Lỗi tạo hóa đơn:", err);
        res.status(500).json({ message: err.message });
    }
});