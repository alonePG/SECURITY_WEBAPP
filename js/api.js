// === CONFIG: ใส่ URL ของ GAS Web App ===
const API_URL = "https://script.google.com/macros/s/AKfycby_ZJhHwdSJET9T3BD2zdBLwTj1juGD8iQQO3MeKe7QPq5ffSeg8z02c9XjNsKl4L_c/exec";

// === เรียก API แบบ POST ===
async function callAPI(action, data = {}) {
    try {
        const body = new URLSearchParams();
        body.append("action", action);

        // เพิ่มข้อมูลอื่น ๆ
        for (const key in data) {
            body.append(key, data[key]);
        }

        const res = await fetch(API_URL, {
            method: "POST",
            body: body,
        });

        return await res.json();
    } catch (err) {
        console.error("API ERROR:", err);
        return { status: "error", message: "ไม่สามารถเชื่อมต่อ API ได้" };
    }
}

// === API: Login จริง ===
async function apiLogin(username, password) {
    return await callAPI("login", { username, password });
}


// === API: บันทึกเวลาเข้า ===
async function apiClockIn(payload) {
  return await callAPI("clockIn", payload);
}

// === API: เช็กสถานะลงเวลาเวรปัจจุบัน ===
async function apiGetTodayStatus(employeeId) {
  return await callAPI("getTodayStatus", { employeeId });
}

// === API: ดึงประวัติลงเวลาย้อนหลัง ===
async function apiGetMyLogs(employeeId, days = 7) {
  return await callAPI("getMyLogs", { employeeId, days });
}

// === API: บันทึกเวลาออก ===
async function apiClockOut(payload) {
  return await callAPI("clockOut", payload);
}
