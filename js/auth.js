// js/auth.js

const AUTH_STORAGE_KEY = "security_app_auth";

/**
 * อ่าน session ปัจจุบันจาก localStorage
 */
function getAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("อ่าน session ไม่ได้:", e);
    return null;
  }
}

/**
 * บันทึก session หลัง login สำเร็จ
 */
function saveAuthSession(session) {
  if (!session || !session.role) return;

  const dataToSave = {
    username: session.username,
    displayname: session.displayname,
    role: session.role,
    employeeId: session.employeeId || null,
    site: session.site || null,
    zone: session.zone || null,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(dataToSave));
}


/**
 * ล้าง session (ใช้ตอน logout)
 */
function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

/**
 * คืน role ปัจจุบัน (string หรือ null)
 */
function getCurrentRole() {
  const session = getAuthSession();
  return session ? session.role : null;
}

/**
 * คืนชื่อที่ใช้แสดงผล
 */
function getDisplayName() {
  const session = getAuthSession();
  return session && session.displayname ? session.displayname : "-";
}

/**
 * คืน username (สำหรับใช้ต่อในอนาคต)
 */
function getUsername() {
  const session = getAuthSession();
  return session && session.username ? session.username : null;
}

/**
 * logout แล้วกลับไปหน้า Login
 */
function logout() {
  clearAuthSession();
  location.href = "index.html";
}

/**
 * ใช้ในแต่ละหน้า dashboard เพื่อให้แน่ใจว่า role ถูกต้อง
 * requiredRoles: array ของ role ที่อนุญาต เช่น ["ADMIN"], ["USER","SUPERUSER"]
 */
function requireRole(requiredRoles) {
  const role = getCurrentRole();

  if (!role || requiredRoles.indexOf(role) === -1) {
    alert("คุณไม่มีสิทธิ์เข้าหน้านี้ หรือ session หมดอายุแล้ว");
    // เตะกลับหน้า login
    location.href = "index.html";
  }
}

/**
 * ใช้ในแต่ละ dashboard เพื่อเติมชื่อบนหน้า
 */
function initDashboard() {
  const nameEl = document.getElementById("displayName");
  if (nameEl) {
    nameEl.textContent = getDisplayName();
  }
}
