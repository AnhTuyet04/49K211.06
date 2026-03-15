/* ===============================
   MODULE: BÁO CÁO & THỐNG KÊ
   =============================== */

/* Hàm render giao diện module */
function renderBaoCaoThongKeModule(){

    const main = document.getElementById("main-content");

    main.innerHTML = `
    <section id="module-baocao-thongke" class="page-section active">
    <main class="p-6">
        <!-- ===== HEADER ===== -->
        <div class="flex justify-between items-start mb-6">
            <div>
                <h2 class="text-3xl font-bold text-gray-800">Báo cáo & Thống kê</h2>
                <p class="text-gray-400 mt-1 font-medium">DMS > Báo cáo & Thống kê</p>
                <h3 class="text-lg font-bold text-gray-500 mt-10">Thống kê tỷ lệ sử dụng phòng</h3>
            </div>
        </div>


        <!-- ===== THỐNG KÊ NHANH ===== -->
        <div class="flex gap-4 mb-8">
            <div class="stat-card text-left">
                <p class="text-[10px] font-bold text-gray-400">TỔNG PHÒNG</p>
                <p class="text-3xl font-bold" id="statTotalRoom">0</p>
            </div>

            <div class="stat-card border-l-4 border-green-500 text-left">
                <p class="text-[10px] font-bold text-gray-400">PHÒNG TRỐNG</p>
                <p class="text-3xl font-bold text-green-500" id="statEmptyRoom">0</p>
            </div>

            <div class="stat-card border-l-4 border-red-500 text-left">
                <p class="text-[10px] font-bold text-gray-400">PHÒNG ĐẦY</p>
                <p class="text-3xl font-bold text-red-500" id="statFullRoom">0</p>
            </div>

            <div class="stat-card border-l-4 border-blue-500 text-left">
                <p class="text-[10px] font-bold text-gray-400">TỔNG SV</p>
                <p class="text-3xl font-bold text-blue-500" id="statTotalSV">0</p>
            </div>

            <div class="stat-card border-l-4 border-purple-400 text-left">
                <p class="text-[10px] font-bold text-gray-400">TỶ LỆ</p>
                <p class="text-3xl font-bold text-purple-500" id="statUsageRate">0%</p>
            </div>
        </div>


        <!-- ===== DASHBOARD PHÂN TÍCH ===== -->
        <div class="grid grid-cols-2 gap-6">

            <!-- THỐNG KÊ THEO KHU -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">

                <h2 class="font-bold mb-4">
                    Chi tiết theo Khu vực
                </h2>

                <table class="w-full text-sm">

                    <thead class="text-gray-400 text-xs border-b">
                        <tr>
                            <th class="text-left py-2">KHU VỰC</th>
                            <th class="text-left">SỨC CHỨA (T)</th>
                            <th class="text-left">HIỆN CÓ (S)</th>
                            <th class="text-left">TỶ LỆ (%)</th>
                        </tr>
                    </thead>

                    <tbody id="areaStatsTable"></tbody>

                </table>

                <div class="mt-6 p-6 border border-dashed rounded-lg text-center text-gray-400 text-sm">
                    Hệ thống tự động cảnh báo khi tỷ lệ > 90%
                </div>

            </div>


            <!-- Thống kê theo Loại phòng -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">

                <h2 class="font-bold mb-4">
                    Thống kê theo Loại phòng
                </h2>

                <div id="genderStats"></div>

            </div>

        </div>

    </section>
    `;
}

/* ===============================
   LOAD DỮ LIỆU BÁO CÁO
   =============================== */

async function loadBaoCaoThongKe(){
    try{
        const res = await fetch("http://localhost:3000/api/Phong");

        // Kiểm tra API có trả lỗi không
        if(!res.ok){
            throw new Error("API không phản hồi hoặc DB lỗi");
        }

        const data = await res.json();

        // Nếu API trả dữ liệu rỗng
        if(!data || data.length === 0){
            throw new Error("Không có dữ liệu từ database");
        }
        renderBaoCaoThongKe(data);
    }
    catch(err){

        console.error("Không tải được dữ liệu báo cáo:", err);

        // ===== THÔNG BÁO LỖI TRÊN GIAO DIỆN =====
        alert("Không kết nối được Database. Hệ thống sẽ dùng dữ liệu mẫu.");

        // ===== DỮ LIỆU GIẢ (MOCK DATA) =====
        const mockData = [

            {
                TenPhong:"A101",
                Khu:"A",
                LoaiPhong:"Phòng nam",
                SoSinhVienHienTai:4,
                SucChuaToiDa:6,
                TrangThaiPhong:"Đang sử dụng",
                GhiChu:""
            },
            {
                TenPhong:"A102",
                Khu:"A",
                LoaiPhong:"Phòng nam",
                SoSinhVienHienTai:0,
                SucChuaToiDa:6,
                TrangThaiPhong:"Trống",
                GhiChu:""
            },
            {
                TenPhong:"B201",
                Khu:"B",
                LoaiPhong:"Phòng nữ",
                SoSinhVienHienTai:6,
                SucChuaToiDa:6,
                TrangThaiPhong:"Đầy",
                GhiChu:""
            },
            {
                TenPhong:"C301",
                Khu:"C",
                LoaiPhong:"Phòng nữ",
                SoSinhVienHienTai:3,
                SucChuaToiDa:6,
                TrangThaiPhong:"Đang sử dụng",
                GhiChu:""
            }
        ];
        // Render dữ liệu giả
        renderBaoCaoThongKe(mockData);
    }
}

/* ===============================
   XỬ LÝ THỐNG KÊ
   =============================== */

function renderBaoCaoThongKe(data){

    // Tổng số phòng trong hệ thống
    let totalRoom = data.length;

    // Số phòng trống và phòng đầy
    let emptyRoom = 0;
    let fullRoom = 0;

    // Tổng số sinh viên hiện tại trong tất cả phòng
    let totalSV = 0;

    // Tổng sức chứa tối đa của tất cả phòng
    let totalCapacity = 0;

    // Thống kê theo từng khu vực (A, B, C)
    // capacity: tổng sức chứa của khu
    // students: tổng số sinh viên đang ở trong khu
    let areaStats = {
        A:{capacity:0, students:0},
        B:{capacity:0, students:0},
        C:{capacity:0, students:0}
    };

    // Biến đếm số phòng nam và nữ
    let male = 0;
    let female = 0;

    // Duyệt toàn bộ danh sách phòng để tính toán thống kê
    data.forEach(room=>{

        // Cộng dồn số sinh viên hiện tại
        totalSV += room.SoSinhVienHienTai;

        // Cộng dồn tổng sức chứa
        totalCapacity += room.SucChuaToiDa;

        // Kiểm tra trạng thái phòng để đếm phòng trống / đầy
        if(room.TrangThaiPhong === "Trống") emptyRoom++;
        if(room.TrangThaiPhong === "Đầy") fullRoom++;

        // Thống kê theo khu vực (A, B, C)
        if(areaStats[room.Khu]){

            // Cộng sức chứa của phòng vào khu
            areaStats[room.Khu].capacity += room.SucChuaToiDa;

            // Cộng số sinh viên vào khu
            areaStats[room.Khu].students += room.SoSinhVienHienTai;

        }
        // Phân loại sinh viên theo giới tính dựa vào loại phòng
        if(room.LoaiPhong === "Nam") male += room.SoSinhVienHienTai;
        if(room.LoaiPhong === "Nữ") female += room.SoSinhVienHienTai;

    });

    /* ===== THỐNG KÊ TỔNG ===== */

    // Hiển thị tổng số phòng
    document.getElementById("statTotalRoom").innerText = totalRoom;

    // Hiển thị số phòng trống
    document.getElementById("statEmptyRoom").innerText = emptyRoom;

    // Hiển thị số phòng đầy
    document.getElementById("statFullRoom").innerText = fullRoom;

    // Hiển thị tổng số sinh viên
    document.getElementById("statTotalSV").innerText = totalSV;

    // Tính tỷ lệ sử dụng phòng (%)
    // Công thức: số sinh viên hiện tại / tổng sức chứa
    let usageRate = Math.round((totalSV/totalCapacity)*100);

    // Hiển thị tỷ lệ sử dụng phòng
    document.getElementById("statUsageRate").innerText = usageRate + "%";

    /* ===== BẢNG THEO KHU ===== */
    // Biến lưu HTML để render bảng
    let html="";

    // Lặp qua từng khu vực (A, B, C)
    Object.keys(areaStats).forEach(Khu=>{

        // T = Tổng sức chứa của khu
        let T = areaStats[Khu].capacity;

        // S = Tổng số sinh viên hiện tại của khu
        let S = areaStats[Khu].students;

        // Tính tỷ lệ sử dụng phòng của khu
        // Nếu T = 0 thì tránh chia cho 0
        let ratio = T===0?0:Math.round((S/T)*100);

        // Mặc định màu thanh tiến trình
        let color = "bg-green-500";

        // Nếu tỷ lệ > 90% => cảnh báo đỏ (gần quá tải)
        if(ratio>90) color="bg-red-500";

        // Nếu tỷ lệ < 50% => màu vàng (còn nhiều phòng trống)
        else if(ratio<50) color="bg-yellow-500";


        // Tạo HTML cho từng dòng của bảng
        html+=`
        <tr class="border-b">
            <td class="py-3 font-semibold">
                Khu ${Khu}
            </td>

            <td>${T}</td>

            <td class="text-blue-500 font-semibold">
                ${S}
            </td>

            <td>
                <div class="flex items-center gap-3">
                    <!-- Thanh progress thể hiện tỷ lệ sử dụng -->
                    <div class="progress-bar-container flex-1">
                        <div class="progress-fill ${color}" style="width:${ratio}%"></div>
                    </div>

                    <!-- Hiển thị số % -->
                    <span class="text-sm font-semibold">${ratio}%</span>
                </div>
            </td>
        </tr>
        `;

    });

    // Render bảng thống kê theo khu
    document.getElementById("areaStatsTable").innerHTML = html;

    /* ===== THỐNG KÊ GIỚI TÍNH ===== */
    // Tổng số sinh viên (nam + nữ)
    let totalGender =  male + female;

    // Tính tỷ lệ nam
    let maleRate = totalGender===0?0:Math.round((male/totalGender)*100);

    // Tính tỷ lệ nữ
    let femaleRate = totalGender===0?0:Math.round((female/totalGender)*100);

    // Render thống kê giới tính
    document.getElementById("genderStats").innerHTML=`

        <div class="flex justify-between mb-6">
            <div>
                <p class="font-semibold">Phòng nam</p>
                <p class="text-gray-400 text-xs">${male} SV</p>
            </div>

            <div class="font-bold text-blue-500">
                ${maleRate}%
            </div>
        </div>

        <div class="flex justify-between">
            <div>
                <p class="font-semibold">Phòng nữ</p>
                <p class="text-gray-400 text-xs">${female} SV</p>
            </div>

            <div class="font-bold text-pink-500">
                ${femaleRate}%
            </div>
        </div>
    `;
}