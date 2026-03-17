const express = require("express");
const cors = require("cors");
const sql = require("mssql");

const app = express();

app.use(cors());
app.use(express.static(__dirname));
app.use(express.json());

/* =====================================================
   KẾT NỐI DATABASE SQL SERVER
===================================================== */

const dbConfig = {
    user: "sa",
    password: "admin2712",
    server: "DESKTOP-N41HMTC\\TUYET",
    database: "DMS_Group6",
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

/* =====================================================
   SERVER RUN
===================================================== */

app.listen(3000, () => {
    console.log("Server đang chạy tại http://localhost:3000");
});


let pool;

sql.connect(dbConfig)
.then(p => {
    pool = p;
    console.log("Kết nối SQL Server thành công");
})
.catch(err => console.error("Lỗi kết nối database:", err));

/* =====================================================
   API: LẤY DANH SÁCH PHÒNG
   URL: http://localhost:3000/api/Phong
===================================================== */

app.get("/api/Phong", async (req, res) => {
    try {

        const result = await sql.query(`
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

/* =====================================================
   API: LẤY SINH VIÊN THEO PHÒNG
   URL: http://localhost:3000/api/SinhVien/:roomName
===================================================== */

app.get("/api/SinhVien/:roomName", async (req, res) => {

    try {        
        
        const room = req.params.roomName;

        const result = await pool.request()
        .input("room", sql.VarChar, room)
        .query("SELECT * FROM SinhVien WHERE TenPhong = @room");

        res.json(result.recordset);

    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi server");
    }
});

app.post("/api/Phong", async (req, res) => {

    try {

        const { TenPhong, Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu } = req.body;

        await pool.request()
        .input("TenPhong", sql.VarChar, TenPhong)
        .input("Khu", sql.VarChar, Khu)
        .input("LoaiPhong", sql.VarChar, LoaiPhong)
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

app.put("/api/Phong/:roomName", async (req, res) => {

    try {

        const roomName = req.params.roomName;

        const { Khu, LoaiPhong, SucChuaToiDa, SoSinhVienHienTai, TrangThaiPhong, GhiChu } = req.body;

        await pool.request()
        .input("TenPhong", sql.VarChar, roomName)
        .input("Khu", sql.VarChar, Khu)
        .input("LoaiPhong", sql.VarChar, LoaiPhong)
        .input("SucChuaToiDa", sql.Int, SucChuaToiDa)
        .input("SoSinhVienHienTai", sql.Int, SoSinhVienHienTai)
        .input("TrangThaiPhong", sql.NVarChar, TrangThaiPhong)
        .input("GhiChu", sql.NVarChar, GhiChu)
        .query(`
            UPDATE Phong
            SET 
                Khu = @Khu,
                LoaiPhong = @LoaiPhong,
                SucChuaToiDa = @SucChuaToiDa,
                SoSinhVienHienTai = @SoSinhVienHienTai,
                TrangThaiPhong = @TrangThaiPhong,
                GhiChu = @GhiChu
            WHERE TenPhong = @TenPhong
        `);

        res.send("Cập nhật phòng thành công");

    } catch (err) {

        console.error(err);
        res.status(500).send("Lỗi server");

    }

});