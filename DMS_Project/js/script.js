
// ==========================================================
// CẤU TRÚC NÚT BẤM DÙNG CHUNG
// ==========================================================

// const e = require("express");

window.onload = () => {

    renderTrangChuModule();

}

/** Hàm tạo HTML cho các nút bấm dựa trên cấu hình (Style Tailwind và Icon FontAwesome) */
function createButton(type, onClick) {
    const config = {
        "Sửa": { class: "flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 flex items-center justify-center gap-2", icon: "fa-pen-to-square" },
        "Đóng": { class: "flex-1 bg-gray-100 py-2.5 rounded-lg text-gray-600 hover:bg-gray-200 font-bold", icon: "" },
        "Lưu": { class: "flex-[2] bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-md", icon: "" },
        "Hủy": { class: "flex-1 bg-gray-100 text-gray-600 py-3 rounded-lg font-bold hover:bg-gray-200", icon: "" },
        "Xóa": { class: "flex-1 bg-red-500 text-white py-2.5 rounded-lg font-bold hover:bg-red-600", icon: "fa-trash-can" }
    };
    const btn = config[type];
    if (!btn) return ""; // Trả về chuỗi rỗng nếu loại nút không tồn tại trong cấu hình
    const iconHtml = btn.icon ? `<i class="fa-solid ${btn.icon}"></i> ` : "";
    return `<button onclick="${onClick}" class="${btn.class}">${iconHtml}${type}</button>`;
}

// ==========================================================
// HÀM ĐIỀU HƯỚNG CHUYỂN TRANG
// ==========================================================
// Hàm chuyển đổi giữa các trang/module trong giao diện 
function switchPage(pageId, element){ 

    // Bỏ active của tất cả menu 
    document.querySelectorAll('.nav-item') 
    .forEach(nav => nav.classList.remove('nav-active')); 

    // Active menu vừa click 
    element.classList.add('nav-active'); 
    
    const main = document.getElementById("main-content"); 
    if(pageId === "Phong"){ 
        renderPhongModule(); 
        loadPhong("Phong"); 
    } 
    else if(pageId === "Bao cao & Thong ke"){ 
        renderBaoCaoThongKeModule(); 
        loadBaoCaoThongKe(); 
    } 
    else if(pageId === "Trang Chu"){
        renderTrangChuModule();
    }
    else if(pageId === "Sinh Vien"){
        renderSinhVienModule();
    }
    else if(pageId === "Hop Dong"){
        renderHopDongModule();
    }
    else if(pageId === "Hoa Don"){
        renderHoaDonModule();
    }
    // Module chưa phát triển 
    else{ 
        main.innerHTML = `
        <section class="page-section active"> 
            <main class="p-6"> 
            <!-- Header giống các module khác --> 
            <div class="flex justify-between items-start mb-6"> 
                <div> 
                    <h2 class="text-3xl font-bold text-gray-800">${pageId}</h2> 
                    <p class="text-gray-400 mt-1 font-medium">DMS > ${pageId}</p> 
                </div> 
            </div> 
            
            <!-- Nội dung --> 
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-20 text-center text-gray-400"> 
            Module đang được phát triển 
            </div> 
        </section>` 
    ;} 
}

/** Hàm bổ trợ để chuyển sang trang Báo cáo từ thẻ thống kê */
function goToReportPage() {
    // 1. Tìm tất cả các mục menu bên trái
    const navItems = document.querySelectorAll('.nav-item');
    
    // 2. Tìm mục có tên là "Báo cáo & Thống kê"
    const reportMenu = Array.from(navItems).find(nav => 
        nav.innerText.includes('Báo cáo') || nav.innerText.includes('Thống kê')
    );

    if (reportMenu) {
        // 3. Gọi hàm chuyển trang đã có sẵn trong script.js
        switchPage("Bao cao & Thong ke", reportMenu);
    } else {
        // Nếu không tìm thấy menu, vẫn cố gắng render module báo cáo
        renderBaoCaoThongKeModule();
        loadBaoCaoThongKe();
    }
}

// ==========================================================
// HÀM BẬT/TẮT MODAL VÀ DỌN DẸP FORM
// ==========================================================
// Hàm bật/tắt modal (popup form thêm/sửa dữ liệu)
function toggleModal(id) { 

    // Lấy phần tử modal theo id
    const m = document.getElementById(id);

    // Thêm hoặc xóa class 'active' để hiển thị hoặc ẩn modal
    const active = m.classList.toggle('active');

    // Chỉ thực hiện dọn dẹp nếu đây là Modal THÊM và nó đang ĐÓNG
    if (!active && id === 'addRoomModal') {
        // Cập nhật đúng các ID của Modal Thêm (addRoom...)
        document.getElementById('addRoomName').value = "";
        document.getElementById('addRoomKhu').value = "";
        document.getElementById('addRoomType').value = "";
        document.getElementById('addRoomMax').value = "";
        document.getElementById('addRoomNote').value = "";

        // Reset trạng thái hiển thị
        const nameInput = document.getElementById('addRoomName');
        nameInput.disabled = false;
        nameInput.style.backgroundColor = "";
        
        document.getElementById('addRoomStatus').value = "Trống";
        document.getElementById('addRoomCurrent').value = "0";
    }
}

// Hàm đóng modal khi click ra bên ngoài vùng modal
function closeModal(e, id) { 

    // Kiểm tra nếu phần tử được click chính là nền modal (không phải nội dung bên trong)
    if(e.target === document.getElementById(id)) 

        // Gọi lại hàm toggleModal để đóng modal
        toggleModal(id); 
}

// hàm hiển thị thông báo (toast) khi thực hiện các thao tác như thêm/sửa dữ liệu
function showToast(message){

    // Tạo thẻ div để chứa thông báo
    const toast = document.createElement("div");

    // Gán nội dung thông báo
    toast.innerText = message;

    // ===== Thiết lập CSS cho toast =====

    toast.style.position = "fixed";   // cố định vị trí trên màn hình
    toast.style.bottom = "10px";         // cách mép dưới 
    toast.style.left = "10px";        // cách mép trái (hiển thị góc trái)

    toast.style.background = "#04c54b"; // màu nền (xanh lá - thường dùng cho success)
    toast.style.color = "white";        // màu chữ
    toast.style.padding = "12px 20px";  // khoảng cách bên trong
    toast.style.borderRadius = "6px";   // bo góc
    toast.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)"; // đổ bóng

    toast.style.fontWeight = "500";     // độ đậm chữ
    toast.style.zIndex = "9999";        // đảm bảo nằm trên cùng (không bị che)

    toast.style.opacity = "0";          // ban đầu ẩn (phục vụ hiệu ứng fade in)
    toast.style.transition = "opacity 0.3s"; // hiệu ứng mờ dần (fade)

    // Thêm toast vào body để hiển thị
    document.body.appendChild(toast);

    // ===== Hiệu ứng hiện lên (fade in) =====
    setTimeout(()=>{
        toast.style.opacity = "1";  // chuyển từ 0 -> 1 (hiện ra)
    },10); // delay nhỏ để trình duyệt kịp render

    // ===== Tự động ẩn sau 3 giây =====
    setTimeout(()=>{
        toast.style.opacity = "0"; // mờ dần (fade out)

        // Sau khi fade out xong (0.3s) thì xóa khỏi DOM
        setTimeout(()=> toast.remove(),300);

    },3000); // 3000ms = 3 giây
}