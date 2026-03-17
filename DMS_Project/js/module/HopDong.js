/* Hàm render giao diện module */
function renderHopDongModule(){

    const main = document.getElementById("main-content");

    main.innerHTML = `
    <section id="module-hopdong" class="page-section active">
        <main class="p-6">
            <!-- ===== HEADER ===== -->
            <div class="flex justify-between items-start mb-6">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Quản lý Hợp đồng</h2>
                    <p class="text-gray-400 mt-1 font-medium">DMS > Hợp đồng</p>
                </div>
            </div>

            <!-- Nội dung --> 
            <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-20 text-center text-gray-400"> 
                Module đang được phát triển 
            </div>
    </section>
    `;
}