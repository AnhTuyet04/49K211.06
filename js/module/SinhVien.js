function renderSinhVien(){
    // Biến đếm số sinh viên nam và nữ
    let male = 0;
    let female = 0;

    /* ===== THỐNG KÊ GIỚI TÍNH ===== */
    // Tổng số sinh viên (nam + nữ)
    let totalGender = male + female;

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