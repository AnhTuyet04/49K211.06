/* =========================
   MODULE: LOGIN
   Dùng cho DMSGroup6.html
========================= */


/* ---------- Helpers ---------- */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


function getMainContent() {
    return document.getElementById("main-content");
}


function getPageHeader() {
    return document.getElementById("page-header");
}


function hideSystemLayout() {
    const header = document.querySelector("header");
    const nav = document.querySelector("nav");

    if (header) header.style.display = "none";
    if (nav) nav.style.display = "none";

    const main = getMainContent();
    if (main) {
        main.className = "bg-[#4a4a4a] p-0";
        main.style.height = "100vh";
        main.style.overflow = "hidden";
    }
}


function showSystemLayout() {
    const header = document.querySelector("header");
    const nav = document.querySelector("nav");

    if (header) header.style.display = "flex";
    if (nav) nav.style.display = "flex";

    const main = getMainContent();
    if (main) {
        main.className = "flex-1 p-6 bg-gray-50";
        main.style.height = "";
        main.style.overflow = "";
    }
}


/* ---------- LOGIN API ---------- */
async function authenticateLogin(email, password) {
    try {
        const normalizedEmail = String(email || "").trim().toLowerCase();
        const normalizedPassword = String(password || "");


        console.log("Email gui di:", JSON.stringify(normalizedEmail));
        console.log("Mat khau gui di:", JSON.stringify(normalizedPassword));
        console.log(
            "Ma ky tu password:",
            [...normalizedPassword].map((ch) => `${ch} => ${ch.charCodeAt(0)}`),
        );


        const response = await fetch(`${BASE_URL}/api/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                Email: normalizedEmail,
                MatKhau: normalizedPassword,
            }),
        });


        const data = await response.json();


        if (!response.ok) {
            return {
                success: false,
                message: data.message || "Đăng nhập thất bại",
            };
        }


        return {
            success: true,
            user: {
                id: data.user.MaTaiKhoan,
                username: data.user.TenDangNhap || data.user.Email || "",
                email: data.user.Email || "",
                fullName: data.user.TenHienThi || "",
                phone: data.user.SoDienThoai || "",
                role: data.user.VaiTro || "",
            },
        };
    } catch (error) {
        console.error("Lỗi gọi API login:", error);
        return {
            success: false,
            message: "Không kết nối được server",
        };
    }
}


/* ---------- Render Login ---------- */
function renderLoginModule() {
    const main = getMainContent();
    const pageHeader = getPageHeader();


    if (!main) {
        console.error("Không tìm thấy #main-content");
        return;
    }


    hideSystemLayout();


    if (pageHeader) {
        pageHeader.innerHTML = "";
        pageHeader.style.display = "none";
    }


    main.innerHTML = `
        <section id="module-login" class="w-full" style="height:100vh; background: linear-gradient(135deg, #0f2560 0%, #1e3a8a 50%, #2c4ca3 100%);">
            <div class="w-full h-full flex items-center justify-center px-4" style="backdrop-filter: blur(0px);">

                <!-- Vòng tròn trang trí nền -->
                <div class="fixed w-[500px] h-[500px] rounded-full opacity-10 pointer-events-none" style="background: radial-gradient(circle, #facc15, transparent); top: -150px; right: -150px;"></div>
                <div class="fixed w-[400px] h-[400px] rounded-full opacity-10 pointer-events-none" style="background: radial-gradient(circle, #60a5fa, transparent); bottom: -100px; left: -100px;"></div>
                <div class="fixed w-[200px] h-[200px] rounded-full opacity-5 pointer-events-none" style="background: radial-gradient(circle, #ffffff, transparent); top: 40%; left: 10%;"></div>

                <!-- CARD ĐĂNG NHẬP -->
                <div class="relative w-full z-10" style="max-width: 960px;">
                    <div class="grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl" style="min-height: 560px;">

                        <!-- ===== LEFT: BRAND PANEL ===== -->
                        <div class="relative flex flex-col justify-between p-10 overflow-hidden" style="background: linear-gradient(160deg, #1e40af 0%, #1e3a8a 60%, #0f2560 100%);">
                            <!-- Vòng tròn trang trí trong panel -->
                            <div class="absolute w-64 h-64 rounded-full border border-white/10 -top-16 -right-16 pointer-events-none"></div>
                            <div class="absolute w-40 h-40 rounded-full border border-white/10 bottom-10 -left-10 pointer-events-none"></div>
                            <div class="absolute w-24 h-24 rounded-full bg-yellow-400/10 bottom-32 right-8 pointer-events-none"></div>

                            <!-- Logo -->
                            <div class="relative z-10 flex items-center gap-3">
                                <div class="bg-yellow-400 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg">
                                    <i class="fa-solid fa-hotel text-white text-lg"></i>
                                </div>
                                <div>
                                    <h1 class="text-xl font-extrabold text-white leading-tight tracking-wide">DMS</h1>
                                    <p class="text-[9px] text-blue-300 uppercase tracking-widest">Dormitory Management System</p>
                                </div>
                            </div>

                            <!-- Nội dung giữa panel -->
                            <div class="relative z-10 flex-1 flex flex-col justify-center py-8">
                                <!-- Icon building lớn -->
                                <div class="mb-6">
                                    <div class="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-4 shadow-inner">
                                        <i class="fa-solid fa-building-columns text-4xl text-yellow-400"></i>
                                    </div>
                                    <h2 class="text-3xl font-black text-white leading-tight mb-2">
                                        Hệ thống<br>
                                        <span class="text-yellow-400">Quản lý KTX</span>
                                    </h2>
                                    <p class="text-blue-200 text-sm leading-relaxed mt-3 max-w-xs">
                                        Quản lý phòng ở, sinh viên, hợp đồng và hóa đơn trên một nền tảng duy nhất.
                                    </p>
                                </div>

                                <!-- 3 tính năng nổi bật -->
                                <div class="space-y-3 mt-2">
                                    <div class="flex items-center gap-3">
                                        <div class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                            <i class="fa-solid fa-bed text-yellow-400 text-sm"></i>
                                        </div>
                                        <span class="text-blue-100 text-sm font-medium">Quản lý phòng & sinh viên</span>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                            <i class="fa-solid fa-file-contract text-yellow-400 text-sm"></i>
                                        </div>
                                        <span class="text-blue-100 text-sm font-medium">Hợp đồng & hóa đơn tự động</span>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                            <i class="fa-solid fa-chart-pie text-yellow-400 text-sm"></i>
                                        </div>
                                        <span class="text-blue-100 text-sm font-medium">Báo cáo & thống kê trực quan</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Footer panel -->
                            <div class="relative z-10">
                                <p class="text-blue-300 text-[11px]">© 2026 DMS – Nhóm 06 · 49K211</p>
                            </div>
                        </div>

                        <!-- ===== RIGHT: FORM PANEL ===== -->
                        <div class="bg-white flex items-center justify-center p-10 lg:p-12">
                            <div class="w-full max-w-sm">

                                <!-- Tiêu đề -->
                                <div class="mb-8">
                                    <h3 class="text-3xl font-black text-[#0f2560] mb-1">Đăng nhập</h3>
                                    <p class="text-gray-400 text-sm">Nhập thông tin tài khoản để tiếp tục</p>
                                </div>

                                <form id="loginForm" novalidate>

                                    <!-- Email -->
                                    <div class="mb-5">
                                        <label for="loginEmail" class="block mb-2 text-[13px] font-bold text-slate-600 uppercase tracking-wider">
                                            Email
                                        </label>
                                        <div class="relative">
                                            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                                <i class="fa-regular fa-envelope text-sm"></i>
                                            </span>
                                            <input
                                                type="text"
                                                id="loginEmail"
                                                name="email"
                                                placeholder="Nhập địa chỉ email"
                                                autocomplete="username"
                                                class="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-[14px] outline-none transition focus:border-blue-500 focus:bg-white focus:shadow-sm"
                                            />
                                        </div>
                                        <p id="loginEmailError" class="mt-1.5 text-[12px] text-red-500 font-medium hidden"></p>
                                    </div>

                                    <!-- Mật khẩu -->
                                    <div class="mb-6">
                                        <label for="loginPassword" class="block mb-2 text-[13px] font-bold text-slate-600 uppercase tracking-wider">
                                            Mật khẩu
                                        </label>
                                        <div class="relative">
                                            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                                <i class="fa-solid fa-lock text-sm"></i>
                                            </span>
                                            <input
                                                type="password"
                                                id="loginPassword"
                                                name="password"
                                                placeholder="Nhập mật khẩu"
                                                autocomplete="current-password"
                                                class="w-full h-12 rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-12 text-[14px] outline-none transition focus:border-blue-500 focus:bg-white focus:shadow-sm"
                                            />
                                            <button
                                                type="button"
                                                id="toggleLoginPassword"
                                                class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                                                aria-label="Hiện mật khẩu"
                                            >
                                                <i class="fa-regular fa-eye text-sm"></i>
                                            </button>
                                        </div>
                                        <p id="loginPasswordError" class="mt-1.5 text-[12px] text-red-500 font-medium hidden"></p>
                                    </div>

                                    <!-- Nút đăng nhập -->
                                    <button
                                        type="submit"
                                        class="w-full h-12 rounded-xl text-white text-[14px] font-bold tracking-wide transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2"
                                        style="background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%); box-shadow: 0 8px 24px rgba(30,58,138,0.35);"
                                    >
                                        <i class="fa-solid fa-right-to-bracket"></i>
                                        Đăng nhập
                                    </button>

                                </form>

                                <!-- Divider + hint -->
                                <div class="mt-8 pt-6 border-t border-slate-100 text-center">
                                    <p class="text-slate-400 text-[12px]">
                                        <i class="fa-solid fa-shield-halved text-blue-400 mr-1"></i>
                                        Hệ thống được bảo mật · Chỉ dành cho quản trị viên
                                    </p>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    `;


    bindLoginEvents();
}


/* ---------- Bind events ---------- */
function bindLoginEvents() {
    const form = document.getElementById("loginForm");
    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const togglePasswordBtn = document.getElementById("toggleLoginPassword");
    const emailError = document.getElementById("loginEmailError");
    const passwordError = document.getElementById("loginPasswordError");


    if (!form || !emailInput || !passwordInput || !emailError || !passwordError) return;


    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener("click", function () {
            const icon = this.querySelector("i");


            if (passwordInput.type === "password") {
                passwordInput.type = "text";
                if (icon) {
                    icon.classList.remove("fa-eye");
                    icon.classList.add("fa-eye-slash");
                }
            } else {
                passwordInput.type = "password";
                if (icon) {
                    icon.classList.remove("fa-eye-slash");
                    icon.classList.add("fa-eye");
                }
            }
        });
    }


    function clearFieldError(input, errorElement) {
        if (!input || !errorElement) return;


        input.classList.remove("input-error");


        errorElement.textContent = "";
        errorElement.classList.add("hidden");
    }


    function showFieldError(input, errorElement, message) {
        if (!input || !errorElement) return;


        input.classList.add("input-error");


        errorElement.textContent = message;
        errorElement.classList.remove("hidden");
    }


    function markBothFieldsAsInvalid(message) {
        emailInput.classList.add("input-error");
        passwordInput.classList.add("input-error");


        emailError.textContent = "";
        emailError.classList.add("hidden");


        passwordError.textContent = message || "Email hoặc mật khẩu không đúng";
        passwordError.classList.remove("hidden");
    }


    function validateLoginForm() {
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        let valid = true;


        clearFieldError(emailInput, emailError);
        clearFieldError(passwordInput, passwordError);


        if (!email) {
            showFieldError(emailInput, emailError, "Vui lòng nhập email");
            valid = false;
        } else if (!isValidEmail(email)) {
            showFieldError(emailInput, emailError, "Email không hợp lệ");
            valid = false;
        }


        if (!password) {
            showFieldError(passwordInput, passwordError, "Vui lòng nhập mật khẩu");
            valid = false;
        }


        return valid;
    }


    form.addEventListener("submit", async function (e) {
        e.preventDefault();


        const valid = validateLoginForm();
        if (!valid) return;


        const email = emailInput.value.trim();
        const password = passwordInput.value;


        clearFieldError(emailInput, emailError);
        clearFieldError(passwordInput, passwordError);


        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Đang đăng nhập...";
        }


        const result = await authenticateLogin(email, password);


        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Đăng nhập";
        }


        if (!result.success) {
            markBothFieldsAsInvalid("Email hoặc mật khẩu không đúng");
            return;
        }


        window.currentUser = result.user;


        clearFieldError(emailInput, emailError);
        clearFieldError(passwordInput, passwordError);


        setTimeout(() => {
            showSystemLayout();


            const pageHeader = getPageHeader();
            if (pageHeader) {
                pageHeader.style.display = "block";
            }


            if (typeof renderTrangChuModule === "function") {
                renderTrangChuModule();
            } else if (typeof switchPage === "function") {
                const firstNavItem = document.querySelector("#main-nav .nav-item");
                switchPage("Trang Chu", firstNavItem);
            } else {
                const main = getMainContent();
                if (main) {
                    main.innerHTML = `
                        <div class="bg-white p-8 rounded-lg shadow border">
                            <h2 class="text-2xl font-bold text-gray-800 mb-2">Đăng nhập thành công</h2>
                            <p class="text-gray-500">Chào mừng bạn đến với hệ thống quản lý ký túc xá.</p>
                        </div>
                    `;
                }
            }


            updateAdminHoverPopup();
            bindAdminHoverMenu();
        }, 800);
    });


    emailInput.addEventListener("input", function () {
        clearFieldError(emailInput, emailError);
        clearFieldError(passwordInput, passwordError);
    });


    passwordInput.addEventListener("input", function () {
        clearFieldError(emailInput, emailError);
        clearFieldError(passwordInput, passwordError);
    });
}


/* ---------- Expose global ---------- */
window.renderLoginModule = renderLoginModule;


/* ------- ĐĂNG XUẤT, TÀI KHOẢN, MẬT KHẨU ------- */


function getCurrentUser() {
    return window.currentUser || null;
}


function getUserInitials(name) {
    if (!name) return "A";
    const words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return words[words.length - 1].charAt(0).toUpperCase();
}


/* ---------- ADMIN MENU + POPUP ACCOUNT ---------- */
function updateAdminHoverPopup() {
    const user = getCurrentUser();
    if (!user) return;


    const avatar = document.getElementById("account-popup-avatar");
    const name = document.getElementById("account-popup-name");
    const role = document.getElementById("account-popup-role");
    const email = document.getElementById("account-popup-email");
    const phone = document.getElementById("account-popup-phone");
    const adminName = document.getElementById("admin-display-name");
    const adminAvatar = document.getElementById("admin-display-avatar");


    const initials = getUserInitials(user.fullName || user.email || "Q");


    if (avatar) avatar.innerHTML = '<i class="fa-solid fa-user text-2xl"></i>';
    if (name) name.textContent = user.fullName || "Quản trị viên";
    if (role) role.textContent = user.role || "Admin";
    if (email) email.textContent = user.email || "Chưa có email";
    if (phone) phone.textContent = user.phone || "Chưa có số điện thoại";
    if (adminName) adminName.textContent = user.fullName || "Quản trị viên";
    if (adminAvatar) adminAvatar.innerHTML = '<i class="fa-solid fa-user text-sm"></i>';
}


function toggleAdminMenu(event) {
    if (event) {
        event.stopPropagation();
    }


    const dropdown = document.getElementById("admin-dropdown");
    if (!dropdown) return;


    updateAdminHoverPopup();


    const isHidden = dropdown.classList.contains("hidden");


    if (isHidden) {
        dropdown.classList.remove("hidden");
    } else {
        dropdown.classList.add("hidden");
        closeAccountHoverPopup();
    }
}


function openAccountHoverPopup() {
    const popup = document.getElementById("account-hover-popup");
    if (!popup) return;


    updateAdminHoverPopup();
    popup.classList.remove("hidden");
}


function closeAccountHoverPopup() {
    const popup = document.getElementById("account-hover-popup");
    if (!popup) return;


    popup.classList.add("hidden");
}


function closeAdminDropdown() {
    const dropdown = document.getElementById("admin-dropdown");
    if (!dropdown) return;


    dropdown.classList.add("hidden");
}


function closeAdminMenu() {
    closeAdminDropdown();
    closeAccountHoverPopup();
}


function bindAdminHoverMenu() {
    const accountItem = document.getElementById("account-menu-item");
    const popup = document.getElementById("account-hover-popup");
    const dropdown = document.getElementById("admin-dropdown");


    if (
        !accountItem ||
        !popup ||
        !dropdown ||
        accountItem.dataset.bound === "true"
    )
        return;
    accountItem.dataset.bound = "true";


    accountItem.addEventListener("mouseenter", function () {
        if (dropdown.classList.contains("hidden")) return;
        openAccountHoverPopup();
    });


    accountItem.addEventListener("mouseleave", function (event) {
        const related = event.relatedTarget;
        if (related && popup.contains(related)) return;
        closeAccountHoverPopup();
    });


    popup.addEventListener("mouseenter", function () {
        if (dropdown.classList.contains("hidden")) return;
        openAccountHoverPopup();
    });


    popup.addEventListener("mouseleave", function () {
        closeAccountHoverPopup();
    });
}


/* ---------- LOGOUT ---------- */
function openLogoutConfirm() {
    closeAdminMenu();


    const modal = document.getElementById("logoutModal");
    if (!modal) return;


    modal.classList.remove("hidden");
    modal.classList.add("flex");
}


function closeLogoutConfirm() {
    const modal = document.getElementById("logoutModal");
    if (!modal) return;


    modal.classList.remove("flex");
    modal.classList.add("hidden");
}


function confirmLogout() {
    closeLogoutConfirm();
    closeAdminMenu();
    closeChangePasswordModal();


    window.currentUser = null;


    if (typeof renderLoginModule === "function") {
        renderLoginModule();
    }
}


/* ---------- ACCOUNT PAGE ---------- */
function openAccountInfo() {
    closeAdminMenu();


    const user = getCurrentUser();
    if (!user) {
        if (typeof showToast === "function") {
            showToast("Bạn chưa đăng nhập.", "error");
        }
        return;
    }


    document
        .querySelectorAll(".nav-item")
        .forEach((nav) => nav.classList.remove("nav-active"));


    renderAccountPage();
}


function renderAccountPage() {
    const user = getCurrentUser();
    const main = document.getElementById("main-content");
    if (!main || !user) return;


    const initials = getUserInitials(user.fullName);


    main.innerHTML = `
        <section class="page-section active">
            <div class="flex justify-between items-start mb-6">
                <div class="w-full text-center">
                    <h2 class="text-4xl font-bold text-gray-900 mb-2">Thông tin tài khoản</h2>
                    <p class="text-gray-400">Xem và quản lý thông tin cá nhân của tài khoản đang đăng nhập</p>
                </div>
            </div>


            <div class="flex justify-center">
                <div class="w-full max-w-[420px] bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                    <div class="flex flex-col items-center">
                        <div class="w-16 h-16 rounded-full bg-blue-600 text-white text-4xl font-bold flex items-center justify-center mb-4">
                            ${initials}
                        </div>


                        <h3 class="text-[28px] font-bold text-gray-900 text-center mb-2">
                            ${user.fullName}
                        </h3>


                        <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 mb-6">
                            ${user.role}
                        </span>
                    </div>


                    <div class="space-y-4">
                        <div class="border-b border-gray-100 pb-3">
                            <p class="text-[11px] text-gray-400 mb-1">Tên đăng nhập</p>
                            <p class="text-[14px] font-semibold text-gray-900">${user.username || user.email}</p>
                        </div>


                        <div class="border-b border-gray-100 pb-3">
                            <p class="text-[11px] text-gray-400 mb-1">Email</p>
                            <p class="text-[14px] font-semibold text-gray-900">${user.email}</p>
                        </div>


                        <div class="border-b border-gray-100 pb-3">
                            <p class="text-[11px] text-gray-400 mb-1">Số điện thoại</p>
                            <p class="text-[14px] font-semibold text-gray-900">${user.phone}</p>
                        </div>
                    </div>


                    <button
                        onclick="openChangePasswordModal()"
                        class="w-full mt-6 h-12 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                    >
                        Đổi mật khẩu
                    </button>
                </div>
            </div>
        </section>
    `;
}


/* ---------- CHANGE PASSWORD MODAL ---------- */
function clearChangePasswordErrors() {
    const fields = [
        ["currentPassword", "currentPasswordError"],
        ["newPassword", "newPasswordError"],
        ["confirmNewPassword", "confirmNewPasswordError"],
    ];


    fields.forEach(([inputId, errorId]) => {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(errorId);


        if (input) {
            input.classList.remove("border-red-300", "bg-red-50");
            input.classList.add("border-slate-200", "bg-white");
        }


        if (errorEl) {
            errorEl.textContent = "";
            errorEl.classList.add("hidden");
        }
    });
}


function resetChangePasswordForm() {
    const form = document.getElementById("changePasswordForm");
    if (form) form.reset();


    const currentPassword = document.getElementById("currentPassword");
    const newPassword = document.getElementById("newPassword");
    const confirmNewPassword = document.getElementById("confirmNewPassword");


    if (currentPassword) currentPassword.type = "password";
    if (newPassword) newPassword.type = "password";
    if (confirmNewPassword) confirmNewPassword.type = "password";


    const toggles = document.querySelectorAll('[data-toggle-target]');
    toggles.forEach((btn) => {
        const icon = btn.querySelector("i");
        if (icon) {
            icon.classList.remove("fa-eye");
            icon.classList.add("fa-eye-slash");
        }
    });


    clearChangePasswordErrors();
}


function openChangePasswordModal() {
    const user = getCurrentUser();
    if (!user) {
        if (typeof showToast === "function") {
            showToast("Bạn chưa đăng nhập.", "error");
        }
        return;
    }


    closeAdminMenu();


    const modal = document.getElementById("changePasswordModal");
    if (!modal) return;


    resetChangePasswordForm();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}


function closeChangePasswordModal() {
    const modal = document.getElementById("changePasswordModal");
    if (!modal) return;


    modal.classList.remove("flex");
    modal.classList.add("hidden");


    resetChangePasswordForm();
}


function togglePasswordField(inputId, buttonEl) {
    const input = document.getElementById(inputId);
    if (!input || !buttonEl) return;


    const icon = buttonEl.querySelector("i");
    if (!icon) return;


    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
    } else {
        input.type = "password";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    }
}


function bindChangePasswordEvents() {
    const form = document.getElementById("changePasswordForm");
    if (!form || form.dataset.bound === "true") return;


    form.dataset.bound = "true";


    const currentPassword = document.getElementById("currentPassword");
    const newPassword = document.getElementById("newPassword");
    const confirmNewPassword = document.getElementById("confirmNewPassword");


    const currentPasswordError = document.getElementById("currentPasswordError");
    const newPasswordError = document.getElementById("newPasswordError");
    const confirmNewPasswordError = document.getElementById(
        "confirmNewPasswordError",
    );


    function clearFieldError(input, errorEl) {
        if (!input || !errorEl) return;
        input.classList.remove("border-red-300", "bg-red-50");
        input.classList.add("border-slate-200", "bg-white");
        errorEl.textContent = "";
        errorEl.classList.add("hidden");
    }


    function showFieldError(input, errorEl, message) {
        if (!input || !errorEl) return;
        input.classList.remove("border-slate-200", "bg-white");
        input.classList.add("border-red-300", "bg-red-50");
        errorEl.textContent = message;
        errorEl.classList.remove("hidden");
    }


    function clearAllErrors() {
        clearFieldError(currentPassword, currentPasswordError);
        clearFieldError(newPassword, newPasswordError);
        clearFieldError(confirmNewPassword, confirmNewPasswordError);
    }


    form.addEventListener("submit", async function (e) {
        e.preventDefault();


        const user = getCurrentUser();
        if (!user) {
            if (typeof showToast === "function") {
                showToast("Bạn chưa đăng nhập.", "error");
            }
            return;
        }


        const currentValue = currentPassword.value;
        const newValue = newPassword.value;
        const confirmValue = confirmNewPassword.value;


        let valid = true;
        clearAllErrors();


        if (!currentValue) {
            showFieldError(
                currentPassword,
                currentPasswordError,
                "Vui lòng nhập mật khẩu hiện tại",
            );
            valid = false;
        }


        if (!newValue) {
            showFieldError(
                newPassword,
                newPasswordError,
                "Vui lòng nhập mật khẩu mới",
            );
            valid = false;
        } else if (newValue === currentValue) {
            showFieldError(
                newPassword,
                newPasswordError,
                "Mật khẩu mới phải khác mật khẩu hiện tại",
            );
            valid = false;
        }


        if (!confirmValue) {
            showFieldError(
                confirmNewPassword,
                confirmNewPasswordError,
                "Vui lòng xác nhận mật khẩu mới",
            );
            valid = false;
        } else if (confirmValue !== newValue) {
            showFieldError(
                confirmNewPassword,
                confirmNewPasswordError,
                "Xác nhận mật khẩu không đúng",
            );
            valid = false;
        }


        if (!valid) return;


        const result = await changePassword(user.id, currentValue, newValue);


        if (!result.success) {
            showFieldError(
                currentPassword,
                currentPasswordError,
                result.message || "Đổi mật khẩu thất bại",
            );
            return;
        }


        closeChangePasswordModal();


        if (typeof showToast === "function") {
            showToast("Đổi mật khẩu thành công", "success");
        }
    });


    [currentPassword, newPassword, confirmNewPassword].forEach((input, index) => {
        if (!input) return;
        input.addEventListener("input", function () {
            if (index === 0) clearFieldError(currentPassword, currentPasswordError);
            if (index === 1) clearFieldError(newPassword, newPasswordError);
            if (index === 2) {
                clearFieldError(confirmNewPassword, confirmNewPasswordError);
            }
        });
    });
}


/* ---------- GLOBAL EVENTS ---------- */
document.addEventListener("click", function (event) {
    const wrapper = document.getElementById("admin-menu-wrapper");
    if (wrapper && !wrapper.contains(event.target)) {
        closeAdminMenu();
    }


    const changePasswordModal = document.getElementById("changePasswordModal");
    if (changePasswordModal && event.target === changePasswordModal) {
        closeChangePasswordModal();
    }


    const logoutModal = document.getElementById("logoutModal");
    if (logoutModal && event.target === logoutModal) {
        closeLogoutConfirm();
    }
});


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeAdminMenu();
        closeLogoutConfirm();
        closeChangePasswordModal();
    }
});


document.addEventListener("DOMContentLoaded", function () {
    bindAdminHoverMenu();
    updateAdminHoverPopup();
    bindChangePasswordEvents();
});


/*đổi mật khẩu */
async function changePassword(maTaiKhoan, matKhauHienTai, matKhauMoi) {
    try {
        const response = await fetch(`${BASE_URL}/api/change-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                MaTaiKhoan: maTaiKhoan,
                MatKhauHienTai: matKhauHienTai,
                MatKhauMoi: matKhauMoi,
            }),
        });


        const data = await response.json();


        if (!response.ok) {
            return { success: false, message: data.message };
        }
        return data;
    } catch (error) {
        return { success: false, message: "Lỗi server" };
    }
}

