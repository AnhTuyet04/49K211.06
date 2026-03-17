// ==========================================================
// KHAI BÁO BIẾN CHUNG: Quản lý dữ liệu và phân trang
// ==========================================================
let rawPhong = [];      // Chứa dữ liệu gốc tải về từ server (chưa qua bộ lọc)
let filteredPhong = []; // Chứa dữ liệu sau khi đã áp dụng các điều kiện tìm kiếm/lọc
let currentPage = 1;    // Theo dõi trang hiện tại đang hiển thị
const rowsPerPage = 10; // Giới hạn số dòng hiển thị trên mỗi trang bảng

/** Tính toán các chỉ số thống kê ở đầu trang (Dashboard mini) */
/** Tính toán các chỉ số thống kê ở đầu trang (Dashboard mini) */
function updateRoomStats() {
    // 1. Tính toán các con số cơ bản
    const total = rawPhong.length; 
    const empty = rawPhong.filter(r => r.TrangThaiPhong === 'Trống').length; 
    const full = rawPhong.filter(r => r.TrangThaiPhong === 'Đầy').length; 
    
    // 2. Tính tổng số sinh viên hiện tại (SV)
    const sv = rawPhong.reduce((sum, r) => sum + (parseInt(r.SoSinhVienHienTai) || 0), 0); 

    // 3. Tính tổng sức chứa tối đa (Capacity)
    const totalCapacity = rawPhong.reduce((sum, r) => sum + (parseInt(r.SucChuaToiDa) || 0), 0);

    // 4. Cập nhật dữ liệu lên giao diện
    document.getElementById('statTotal').innerText = total; 
    document.getElementById('statEmpty').innerText = empty; 
    document.getElementById('statFull').innerText = full; 
    document.getElementById('statSV').innerText = sv; 

    // 5. Tính toán Tỷ lệ sử dụng (%) 
    // Công thức mới: (Tổng SV / Tổng sức chứa) * 100
    const usageRate = totalCapacity > 0 ? Math.round((sv / totalCapacity) * 100) : 0;
    document.getElementById('statRate').innerText = usageRate + '%';
}

// ==========================================================
/** 1. Tải dữ liệu từ Backend API */
async function loadPhong(type) {
    try {
        // Gửi yêu cầu lấy dữ liệu từ server cục bộ
        const response = await fetch(`http://localhost:3000/api/${type}`);
        if (!response.ok) throw new Error("Không thể kết nối Backend");
        const data = await response.json();

        if (type === 'Phong') {
            rawPhong = data; // Gán dữ liệu nhận được vào mảng gốc
            filterData();    // Cập nhật hiển thị bằng cách chạy bộ lọc
            updateRoomStats(); // Cập nhật các con số thống kê (Tổng phòng, phòng trống...)
        }
    } catch (err) {
        console.error("Lỗi:", err);
        // Dữ liệu giả định (Mock data) khi server không phản hồi để đảm bảo giao diện không trống
        // ===== THÔNG BÁO LỖI TRÊN GIAO DIỆN =====
        alert("Không kết nối được Database. Hệ thống sẽ dùng dữ liệu mẫu.");
        rawPhong = [
            {
                TenPhong:"A101",
                Khu:"A",
                LoaiPhong:"Nam",
                SoSinhVienHienTai:4,
                SucChuaToiDa:6,
                TrangThaiPhong:"Trống",
                GhiChu:""
            },
            {
                TenPhong:"A102",
                Khu:"A",
                LoaiPhong:"Nam",
                SoSinhVienHienTai:0,
                SucChuaToiDa:6,
                TrangThaiPhong:"Trống",
                GhiChu:""
            },
            {
                TenPhong:"B201",
                Khu:"B",
                LoaiPhong:"Nữ",
                SoSinhVienHienTai:6,
                SucChuaToiDa:6,
                TrangThaiPhong:"Đầy",
                GhiChu:""
            },
            {
                TenPhong:"C301",
                Khu:"C",
                LoaiPhong:"Nữ",
                SoSinhVienHienTai:3,
                SucChuaToiDa:6,
                TrangThaiPhong:"Trống",
                GhiChu:""
            }
        ];
        filterData();
        updateRoomStats();
    }
}

// ==========================================================
/** 2. Xử lý Lọc và Tìm kiếm dữ liệu */
function filterData() {
    // Lấy giá trị từ các ô input tìm kiếm và dropdown bộ lọc
    const topSearch = document.getElementById('topSearch').value.toLowerCase().trim();
    const roomSearch = document.getElementById('searchRoom').value.toLowerCase().trim();
    const typeFilter = document.getElementById('filterType').value;
    const statusFilter = document.getElementById('filterStatus').value;

    // Duyệt qua mảng rawPhong để giữ lại các phần tử thỏa mãn tất cả điều kiện
    filteredPhong = rawPhong.filter(r => {
        const matchTop = !topSearch || r.TenPhong.toLowerCase().includes(topSearch) || r.TrangThaiPhong.toLowerCase().includes(topSearch);
        const matchRoom = !roomSearch || r.TenPhong.toLowerCase().includes(roomSearch);
        const matchType = !typeFilter || r.LoaiPhong === typeFilter;
        const matchStatus = !statusFilter || r.TrangThaiPhong === statusFilter;
        return matchTop && matchRoom && matchType && matchStatus;
    });
    currentPage = 1; // Reset về trang đầu sau khi lọc
    renderRoomTable(); // Vẽ lại bảng dữ liệu
}

// ==========================================================
/** 3. Hiển thị dữ liệu lên Bảng HTML */
function renderRoomTable() {
    const tbody = document.getElementById('roomTableBody');
    if (!tbody) return;

    // Tính toán vị trí dữ liệu để cắt mảng theo phân trang
    const startIndex = (currentPage - 1) * rowsPerPage;
    const paginatedData = filteredPhong.slice(startIndex, startIndex + rowsPerPage);

    // Chuyển đổi mảng dữ liệu thành chuỗi HTML để chèn vào DOM
    tbody.innerHTML = paginatedData.map((r) => `
        <tr onclick="showRoomDetail('${r.TenPhong}')" class="group border-b border-gray-100 hover:bg-blue-50/50 cursor-pointer transition-all">
            <td class="px-8 py-4 font-bold text-gray-800">${r.TenPhong}</td>
            <td class="px-8 py-4">${r.LoaiPhong}</td>
            <td class="px-8 py-4 font-medium">${r.SoSinhVienHienTai}/${r.SucChuaToiDa}</td>
            <td class="px-8 py-4">
                <span class="px-3 py-1 rounded text-[10px] font-bold 
                    ${r.TrangThaiPhong === 'Đầy' ? 'bg-red-50 text-red-500' :
            r.TrangThaiPhong === 'Trống' ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-orange-500'}">
                    ${r.TrangThaiPhong}
                </span>
            </td>
            <td class="px-8 py-4 text-right" onclick="event.stopPropagation()">
                <button onclick="openEditRoom('${r.TenPhong}')" class="w-8 h-8 rounded bg-gray-50 text-gray-400 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                    <i class="fa-solid fa-pen"></i>
                </button>
            </td>
        </tr>
    `).join('');
    renderPaginationFooter(paginatedData.length); // Vẽ thanh phân trang ở cuối bảng
}

/** Hiển thị chi tiết phòng và danh sách sinh viên đang ở */
async function showRoomDetail(roomName) {
    // Tìm thông tin phòng trong bộ nhớ cục bộ trước
    const room = rawPhong.find(r => r.TenPhong === roomName);
    if (!room) return;

    // --- PHẦN 1: HIỂN THỊ THÔNG TIN PHÒNG ---
    document.getElementById('detName').innerText = "Phòng " + room.TenPhong;
    document.getElementById('detType').innerText = room.LoaiPhong;
    document.getElementById('detKhu').innerText = (room.Khu || "N/A");
    document.getElementById('detMax').innerText = room.SucChuaToiDa + " chỗ";
    document.getElementById('detCurrent').innerText = room.SoSinhVienHienTai + " sinh viên";

    const detNote = document.getElementById('detNote');
    detNote.innerText = room.GhiChu || "Không có ghi chú cụ thể.";
    detNote.style.fontStyle = 'normal';

    // Cập nhật Badge màu sắc dựa trên trạng thái (Trống/Sắp đầy/Đầy)
    const badge = document.getElementById('detStatusBadge');
    badge.innerText = room.TrangThaiPhong;
    badge.className = `px-3 py-1 rounded-full text-[10px] font-bold ${room.TrangThaiPhong === 'Đầy' ? 'bg-red-50 text-red-500' :
        room.TrangThaiPhong === 'Trống' ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-orange-500'
        }`;

    // --- PHẦN 2: LOAD SINH VIÊN TỪ DATABASE ---
    const studentTable = document.getElementById('detStudentList');
    if (studentTable) {
        studentTable.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-gray-400">Đang truy xuất dữ liệu...</td></tr>`;

        try {
            // Fetch danh sách sinh viên thuộc về phòng cụ thể này
            const response = await fetch(`http://localhost:3000/api/SinhVien/${roomName}`);
            if (!response.ok) throw new Error("Lỗi API");

            const students = await response.json();

            if (Array.isArray(students) && students.length > 0) {
                // Hiển thị danh sách sinh viên lên bảng chi tiết
                studentTable.innerHTML = students.map(sv => `
                    <tr class="hover:bg-gray-50 border-b border-gray-50 last:border-0">
                        <td class="p-2 pl-4 font-bold text-blue-700">${sv.MaSinhVien || sv.MSSV}</td>
                        <td class="p-2 text-gray-800">${sv.HoTen || sv.TenSV}</td>
                        <td class="p-2 text-gray-500">${sv.SoDienThoai || sv.MaLop || 'Chưa rõ'}</td>
                    </tr>
                `).join('');
            } else {
                studentTable.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-gray-400 italic">Hiện không có sinh viên trong phòng này.</td></tr>`;
            }
        } catch (err) {
            console.error("Lỗi:", err);
            studentTable.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-red-400">Không thể tải danh sách sinh viên.</td></tr>`;
        }
    }

    // Gán nút chức năng cho modal chi tiết
    document.getElementById('detailModalButtons').innerHTML =
        createButton("Sửa", "openEditRoom('" + roomName + "')") +
        createButton("Đóng", "toggleModal('detailModal')");

    toggleModal('detailModal');
}

// ==========================================================
/** Mở Popup Thêm Phòng */
function openAddRoom() {
    // Reset form bằng hàm reset() tự nhiên của HTML Form
    const form = document.getElementById('addRoomForm');
    if (form) form.reset();
    
    toggleModal("addRoomModal");
}

// ==========================================================
/** Mở Popup Sửa */
function openEditRoom(roomName) {
    const room = rawPhong.find(r => r.TenPhong === roomName);
    if (!room) return;

    // Đóng modal chi tiết nếu đang mở để hiển thị modal sửa
    const detailModal = document.getElementById('detailModal');
    if (detailModal && detailModal.classList.contains('active')) {
        toggleModal('detailModal');
    }

    document.getElementById('editId').value = room.TenPhong;

    // 1. Tên phòng: Khóa (Read-only) theo quy tắc quản lý
    const roomNameInput = document.getElementById('editRoomName');
    roomNameInput.value = room.TenPhong || "";
    roomNameInput.disabled = true;
    roomNameInput.style.cursor = "not-allowed";

    // 2. Khu: Khóa không cho sửa khu vực
    const roomKhu = document.getElementById('editRoomKhu');
    roomKhu.value = room.Khu || "";
    roomKhu.disabled = true;
    roomKhu.style.cursor = "not-allowed";

    // 3. Loại phòng: Cho phép chuyển đổi Nam/Nữ
    const roomType = document.getElementById('editRoomType');
    if (room.LoaiPhong === "Nam") {
        roomType.value = "Nam";
    } else if (room.LoaiPhong === "Nữ") {
        roomType.value = "Nữ";
    } else {
        roomType.value = room.LoaiPhong;
    }
    roomType.disabled = false;
    roomType.style.cursor = "pointer";
    roomType.style.backgroundColor = "";

    // 4. Sức chứa tối đa: Cho phép thay đổi số giường
    const roomMax = document.getElementById('editRoomMax');
    roomMax.value = room.SucChuaToiDa;
    roomMax.disabled = false;
    roomMax.style.cursor = "pointer";

    // 5. Số sinh viên hiện tại: Chỉ hiển thị, không cho nhập tay (Hệ thống tự đếm sinh viên)
    const roomCurrent = document.getElementById('editRoomCurrent');
    roomCurrent.value = room.SoSinhVienHienTai;
    roomCurrent.disabled = true;

    // 6. Trạng thái phòng: Cho phép quản lý cập nhật thủ công nếu cần
    const roomStatus = document.getElementById('editRoomStatus');
    roomStatus.value = room.TrangThaiPhong;
    roomStatus.disabled = false;
    roomStatus.style.cursor = "pointer";
    roomStatus.style.backgroundColor = "";

    // 7. Ghi chú: Chỉnh sửa bình thường
    document.getElementById('editRoomNote').value = room.GhiChu || "";

    toggleModal('editRoomModal');
}

/** Mở Popup Sửa từ màn hình Chi tiết bằng cách trích xuất tên phòng hiện tại */
function openEditFromDetail() {
    const roomName = document.getElementById('detName').innerText.replace("Phòng ", "");
    openEditRoom(roomName);
}

/** [LUỒNG THÊM MỚI] Gửi dữ liệu POST */
async function saveNewRoom(event) {
    if (event) event.preventDefault(); // Chặn tải lại trang

    const roomData = {
        TenPhong: document.getElementById('addRoomName').value.trim(),
        Khu: document.getElementById('addRoomKhu').value,
        LoaiPhong: document.getElementById('addRoomType').value,
        SucChuaToiDa: parseInt(document.getElementById('addRoomMax').value),
        SoSinhVienHienTai: 0, // Mặc định cho phòng mới
        TrangThaiPhong: "Trống",
        GhiChu: document.getElementById('addRoomNote').value.trim()
    };

    // Kiểm tra nhanh dữ liệu bắt buộc
    if (!roomData.TenPhong || !roomData.Khu || !roomData.LoaiPhong || isNaN(roomData.SucChuaToiDa)) {
        alert("Vui lòng điền đầy đủ các thông tin bắt buộc (*)");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/Phong", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(roomData)
        });

        if (!response.ok) throw new Error("Lỗi Server khi thêm phòng");
        
        showToast("Thêm phòng mới thành công!");
        toggleModal('addRoomModal'); // Đóng popup
        loadPhong('Phong');          // Tải lại bảng dữ liệu
    } catch (err) {
        console.error(err);
        alert("Không thể lưu dữ liệu. Vui lòng kiểm tra lại kết nối Server.");
    }
}

/** [LUỒNG CẬP NHẬT] Gửi dữ liệu PUT */
async function updateRoomData(event) {
    if (event) event.preventDefault(); // Chặn tải lại trang

    const id = document.getElementById('editId').value; // Tên phòng gốc dùng làm ID

    const roomData = {
        // Lưu ý: Backend cần các trường này để UPDATE
        Khu: document.getElementById('editRoomKhu').value,
        LoaiPhong: document.getElementById('editRoomType').value,
        SucChuaToiDa: parseInt(document.getElementById('editRoomMax').value),
        SoSinhVienHienTai: parseInt(document.getElementById('editRoomCurrent').value) || 0,
        TrangThaiPhong: document.getElementById('editRoomStatus').value,
        GhiChu: document.getElementById('editRoomNote').value.trim()
    };

    try {
        const response = await fetch(`http://localhost:3000/api/Phong/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(roomData)
        });

        if (!response.ok) throw new Error("Lỗi Server khi cập nhật");

        showToast("Cập nhật thông tin phòng thành công!");
        toggleModal('editRoomModal'); // Đóng popup
        loadPhong('Phong');           // Tải lại bảng dữ liệu
    } catch (err) {
        console.error(err);
        alert("Cập nhật thất bại. Vui lòng thử lại sau.");
    }
}

/** Làm mới các ô lọc về trạng thái ban đầu */
function resetFilters() {
    document.getElementById('topSearch').value = '';
    document.getElementById('searchRoom').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterStatus').value = '';
    filterData();
}

/** Vẽ thanh phân trang (Pagination) ở dưới bảng */
function renderPaginationFooter(currentRows) {
    const totalRows = filteredPhong.length;
    const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
    document.getElementById('showingCount').innerText = `Hiển thị ${currentRows}/${totalRows} phòng`;

    let html = '';
    for (let i = 1; i <= totalPages; i++) {
        // Tạo nút trang, nút active sẽ có màu xanh (blue-600)
        html += `<button onclick="goToPage(${i})" class="w-7 h-7 rounded font-bold transition-all ${i === currentPage ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-gray-100 text-gray-500'}">${i}</button>`;
    }
    document.getElementById('pagination').innerHTML = html;
}

/** Chuyển đến trang cụ thể */
function goToPage(p) { currentPage = p; renderRoomTable(); }

/** Hàm đóng modal khi nhấn ra vùng mờ bên ngoài (Overlay) */
function closeModal(e, id) { if (e.target === document.getElementById(id)) toggleModal(id); }


// ================= TEMPLATE HTML MODULE PHONG =================
const PhongHTML = `
<section id="page-rooms" class="page-section active">
    <main class="p-6">
            <!-- Tiêu đề trang + nút thêm phòng -->
            <div class="flex justify-between items-start mb-6">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Quản lý Phòng ở</h2>
                    <p class="text-gray-400 mt-1 font-medium">DMS &gt; Phòng ở</p>
                </div>

                <!-- Nút mở modal thêm phòng -->
                <button onclick="toggleModal('addRoomModal')" class="bg-[#2563eb] text-white px-5 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-all border-none shadow-lg">
                    <i class="fa-solid fa-circle-plus"></i> Thêm phòng
                </button>
            </div>

            <!-- ================= THỐNG KÊ PHÒNG ================= -->
            <div class="flex gap-4 mb-8">
            <div onclick="goToReportPage()" class="stat-card text-left cursor-pointer hover:shadow-md transition-all">
                <p class="text-[10px] font-bold text-gray-400 text-left">TỔNG PHÒNG</p>
                <p class="text-3xl font-bold" id="statTotal">0</p>
            </div>
            <div onclick="goToReportPage()" class="stat-card border-l-4 border-green-500 text-left cursor-pointer hover:shadow-md transition-all">
                <p class="text-[10px] font-bold text-gray-400">PHÒNG TRỐNG</p>
                <p class="text-3xl font-bold text-green-500" id="statEmpty">0</p>
            </div>
            <div onclick="goToReportPage()" class="stat-card border-l-4 border-red-500 text-left cursor-pointer hover:shadow-md transition-all">
                <p class="text-[10px] font-bold text-gray-400">PHÒNG ĐẦY</p>
                <p class="text-3xl font-bold text-red-500" id="statFull">0</p>
            </div>
            <div onclick="goToReportPage()" class="stat-card border-l-4 border-blue-500 text-left cursor-pointer hover:shadow-md transition-all">
                <p class="text-[10px] font-bold text-gray-400">TỔNG SV</p>
                <p class="text-3xl font-bold text-blue-500" id="statSV">0</p>
            </div>
            <div onclick="goToReportPage()" class="stat-card border-l-4 border-purple-400 text-left cursor-pointer hover:shadow-md transition-all">
                <p class="text-[10px] font-bold text-gray-400">TỶ LỆ</p>
                <p class="text-3xl font-bold text-purple-500" id="statRate">0%</p>
            </div>
        </div>
            <!-- ================= BỘ LỌC TÌM KIẾM ================= -->
            <!-- Thanh tìm kiếm và lọc dữ liệu phòng -->
            <div class="flex gap-4 mb-6">

                <!-- Tìm kiếm theo tên phòng -->
                <input type="text" id="searchRoom" oninput="filterData()" placeholder="Tìm tên phòng..." class="border-none rounded px-4 py-2 w-64 outline-none bg-white shadow-sm focus:ring-1 focus:ring-blue-400">

                <!-- Lọc theo loại phòng -->
                <select id="filterType" onchange="filterData()" class="border-none rounded px-4 py-2 text-gray-600 outline-none bg-white shadow-sm cursor-pointer">
                    <option value="">Tất cả loại phòng</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                </select>

                <!-- Lọc theo trạng thái -->
                <select id="filterStatus" onchange="filterData()" class="border-none rounded px-4 py-2 text-gray-600 outline-none bg-white shadow-sm cursor-pointer">
                    <option value="">Tất cả trạng thái</option>
                    <option value="Trống">Trống</option>
                    <option value="Đầy">Đầy</option>
                    <option value="Bảo trì">Bảo trì</option>
                    <option value="Ngưng sử dụng">Ngưng sử dụng</option>
                </select>

                <!-- Nút reset bộ lọc -->
                <button onclick="resetFilters()" class="text-gray-400 hover:text-red-500 transition-colors px-2 flex items-center gap-1">
                    <i class="fa-solid fa-rotate-left"></i> Reset lọc
                </button>
            </div>

            <!-- ================= BẢNG DỮ LIỆU PHÒNG ================= -->
            <div class="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">

                <!-- Bảng hiển thị danh sách phòng -->
                <table class="w-full text-left">
                    <thead class="bg-gray-50 border-b border-gray-100">
                        <tr class="text-[11px] font-bold text-gray-400 uppercase">
                            <th class="px-8 py-4">Tên phòng</th>
                            <th class="px-8 py-4">Loại phòng</th>
                            <th class="px-8 py-4">Sức chứa</th>
                            <th class="px-8 py-4">Trạng thái</th>
                            <th class="px-8 py-4 text-right">Thao tác</th>
                        </tr>
                    </thead>

                    <!-- Body sẽ được render bằng JavaScript -->
                    <tbody id="roomTableBody" class="divide-y divide-gray-100"></tbody>
                </table>

                <!-- Footer hiển thị phân trang -->
                <footer class="px-8 py-4 flex justify-between items-center text-gray-400 bg-white border-t border-gray-50">
                    <span id="showingCount">Đang tải dữ liệu...</span>
                    <div class="flex gap-1 text-xs" id="pagination"></div>
                </footer>
            </div>
    </main>

    <!-- ================= MODAL CHI TIẾT PHÒNG ================= -->
    <!-- Popup hiển thị thông tin chi tiết phòng -->
    <div id="detailModal" class="modal" onclick="toggleModal('detailModal')">

        <!-- Nội dung modal -->
        <div class="bg-white rounded-xl p-8 w-[500px] shadow-2xl relative" onclick="event.stopPropagation()">

            <!-- Header modal -->
            <div class="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                <div>
                    <h3 class="text-2xl font-bold text-blue-800" id="detName">Chi tiết phòng</h3>
                    <p class="text-gray-400 text-xs mt-1 italic">Thông tin chi tiết</p>
                </div>

                <!-- Badge trạng thái -->
                <span id="detStatusBadge" class="px-3 py-1 rounded-full text-[10px] font-bold"></span>
            </div>

            <!-- Thông tin chi tiết phòng -->
            <div class="grid grid-cols-2 gap-6 text-sm mb-6">

                <!-- Cột thông tin bên trái -->
                <div class="space-y-4">
                    <div><p class="text-gray-400 text-[10px] font-bold uppercase mb-1">Loại phòng</p><p id="detType" class="font-semibold text-gray-800"></p></div>
                    <div><p class="text-gray-400 text-[10px] font-bold uppercase mb-1">Khu</p><p id="detKhu" class="font-semibold text-gray-800"></p></div>
                </div>

                <!-- Cột thông tin bên phải -->
                <div class="space-y-4">
                    <div><p class="text-gray-400 text-[10px] font-bold uppercase mb-1">Sức chứa tối đa</p><p id="detMax" class="font-semibold text-gray-800"></p></div>
                    <div><p class="text-gray-400 text-[10px] font-bold uppercase mb-1">Số sinh viên hiện tại</p><p id="detCurrent" class="font-semibold text-gray-800"></p></div>
                </div>
            </div>

            <!-- Ghi chú phòng -->
            <div class="bg-gray-50 p-4 rounded-lg mb-8 border border-dashed border-gray-200">
                <p class="text-gray-400 text-[10px] font-bold uppercase mb-2">Ghi chú phòng</p>
                <p id="detNote" class="text-gray-600 italic leading-relaxed"></p>
            </div>

            <!-- Danh sách sinh viên trong phòng -->
            <div class="mb-6">
                <p class="text-gray-400 text-[10px] font-bold uppercase mb-3">Danh sách sinh viên đang ở</p>

                <!-- Bảng sinh viên -->
                <div class="max-h-40 overflow-y-auto border border-gray-100 rounded-lg">
                    <table class="w-full text-[11px]">
                        <thead class="bg-gray-50 sticky top-0">
                            <tr class="text-left text-gray-500">
                                <th class="p-2 pl-4">MSSV</th>
                                <th class="p-2">Họ tên</th>
                                <th class="p-2">SDT</th>
                            </tr>
                        </thead>

                        <!-- Render bằng JS -->
                        <tbody id="detStudentList" class="divide-y divide-gray-50 bg-white">
                            </tbody>
                    </table>
                </div>
            </div>

            <!-- Các nút thao tác -->
            <div class="flex gap-3" id="detailModalButtons"></div>
        </div>
    </div>

    <!-- ================= MODAL THÊM PHÒNG ================= -->
    <div id="addRoomModal" class="modal" onclick="toggleModal('addRoomModal')">
        <div class="bg-white rounded-xl p-8 w-[550px] shadow-2xl" onclick="event.stopPropagation()">

            <div class="mb-6 border-b border-gray-100 pb-4">
                <h3 class="text-2xl font-bold text-gray-800">Thêm phòng mới</h3>
                <p class="text-gray-400 text-xs mt-1">
                    Thông tin được đánh dấu <span class="text-red-500 font-bold">*</span> là bắt buộc
                </p>
            </div>

            <form id="addRoomForm" onsubmit="saveNewRoom(event)">
                <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                Tên phòng <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="addRoomName" required
                                placeholder="Ví dụ: D101"
                                class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:border-blue-500 transition-all">
                        </div>

                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                Khu <span class="text-red-500">*</span>
                            </label>
                            <select id="addRoomKhu" required
                                class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer focus:border-blue-500">
                                <option value="">Chọn khu</option>
                                <option value="A">Khu A</option>
                                <option value="B">Khu B</option>
                                <option value="C">Khu C</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                Loại phòng <span class="text-red-500">*</span>
                            </label>
                            <select id="addRoomType" required
                                class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer focus:border-blue-500">
                                <option value="">Chọn loại phòng</option>
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                Trạng thái
                            </label>
                            <select id="addRoomStatus" disabled
                                class="w-full bg-gray-100 border border-gray-200 p-2.5 rounded-lg cursor-not-allowed text-gray-600">
                                <option value="Trống" selected>Trống</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                Sức chứa tối đa <span class="text-red-500">*</span>
                            </label>
                            <select id="addRoomMax" required
                                class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer focus:border-blue-500">
                                <option value="">Chọn sức chứa</option>
                                <option value="4">4 chỗ</option>
                                <option value="6">6 chỗ</option>
                                <option value="8">8 chỗ</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                SV hiện tại
                            </label>
                            <input type="number" id="addRoomCurrent" value="0" disabled
                                class="w-full bg-gray-100 border border-gray-200 p-2.5 rounded-lg cursor-not-allowed text-gray-600">
                        </div>
                    </div>

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                            Ghi chú phòng
                        </label>
                        <textarea id="addRoomNote" rows="3"
                            placeholder="Nhập ghi chú (nếu có)..."
                            class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:border-blue-500 transition-all resize-none"></textarea>
                    </div>

                    <div class="flex gap-3 pt-6 border-t border-gray-100">
                        <button type="submit"
                            class="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-all">
                            Lưu phòng
                        </button>
                        <button type="button" 
                            onclick="toggleModal('addRoomModal')"
                            class="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-bold hover:bg-gray-200 transition-all">
                            Hủy
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- ================= MODAL SỬA PHÒNG ================= -->
    <div id="editRoomModal" class="modal" onclick="toggleModal('editRoomModal')">
    <div class="bg-white rounded-xl p-8 w-[550px] shadow-2xl" onclick="event.stopPropagation()">

        <div class="mb-6 border-b border-gray-100 pb-4">
            <h3 class="text-2xl font-bold text-gray-800">Cập nhật thông tin phòng</h3>
            <p class="text-gray-400 text-xs mt-1">Sửa đổi các thông tin cần thiết bên dưới</p>
        </div>

        <!-- FORM -->
        <form id="editRoomForm" onsubmit="updateRoomData(event)">

            <div class="space-y-4">

                <input type="hidden" id="editId">

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">Tên phòng</label>
                        <input type="text" id="editRoomName"
                        class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:border-blue-500">
                    </div>

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">Khu</label>
                        <select id="editRoomKhu"
                        class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer">
                            <option value="A">Khu A</option>
                            <option value="B">Khu B</option>
                            <option value="C">Khu C</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">Loại phòng</label>
                        <select id="editRoomType"
                        class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer">
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">Trạng thái</label>
                        <select id="editRoomStatus" disabled
                        class="w-full bg-gray-100 border border-gray-200 p-2.5 rounded-lg cursor-not-allowed">
                            <option value="Trống">Trống</option>
                            <option value="Đầy">Đầy</option>
                            <option value="Bảo trì">Bảo trì</option>
                            <option value="Ngưng sử dụng">Ngưng sử dụng</option>
                        </select>
                    </div>

                </div>

                <div class="grid grid-cols-2 gap-4">

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">Sức chứa tối đa</label>
                        <select id="editRoomMax"
                        class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none cursor-pointer">
                            <option value="4">4 chỗ</option>
                            <option value="6">6 chỗ</option>
                            <option value="8">8 chỗ</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1 required">SV hiện tại</label>
                        <input type="number" id="editRoomCurrent" disabled
                        class="w-full bg-gray-100 border border-gray-200 p-2.5 rounded-lg cursor-not-allowed">
                    </div>

                </div>

                <div>
                    <label class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Ghi chú phòng</label>
                    <textarea id="editRoomNote" rows="3"
                    class="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:border-blue-500 resize-none"></textarea>
                </div>

                <div class="flex gap-3 pt-6 border-t border-gray-100">

                    <!-- SUBMIT -->
                    <button type="submit"
                        class="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-all">
                        Cập nhật thay đổi
                    </button>

                    <button type="button"
                    onclick="toggleModal('editRoomModal')"
                    class="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-bold hover:bg-gray-200 transition-all">
                    Đóng
                    </button>

                </div>

            </div>

        </form>

    </div>
    </div>

    
</section>
`;

// Tạo hàm render module Phòng để gọi khi chuyển tab
function renderPhongModule() {
    document.getElementById("main-content").innerHTML = PhongHTML;
}