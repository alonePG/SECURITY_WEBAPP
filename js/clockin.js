// js/clockin.js

document.addEventListener("DOMContentLoaded", () => {
  // เฉพาะ USER ที่ควรเข้าได้
  requireRole(["USER"]);
  initDashboard(); // ใส่ชื่อใน span#displayName

  const btnClockIn   = document.getElementById("btnClockIn");
  const noteInput    = document.getElementById("note");
  const photoInput   = document.getElementById("photoInput");
  const photoPreview = document.getElementById("photoPreview");
  const msg          = document.getElementById("clockinMessage");

  let photoBase64 = "";
  let session = getAuthSession();

  // 🟢 ตัวแปรเก็บพิกัดปัจจุบัน (STEP 2.1)
  let currentLat = null;
  let currentLng = null;

  if (!session) {
    alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
    logout();
    return;
  }

  // ============================
  // STEP 2.1: ขอพิกัด GPS ปัจจุบัน
  // ============================
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        currentLat = pos.coords.latitude;
        currentLng = pos.coords.longitude;
        console.log("GPS position:", currentLat, currentLng);
      },
      (err) => {
        console.error("GPS error:", err);
        // ตอนนี้ยังไม่บังคับ แค่ log ไว้ก่อน
        // เฟสถัดไปเราค่อยกำหนด policy ว่าจะ block หรือให้รายงาน
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  } else {
    console.warn("อุปกรณ์ไม่รองรับ GPS (navigator.geolocation ไม่มี)");
  }

  // ============================
  // STEP 2: โหลดสถานะวันนี้
  // ============================
  loadTodayStatus(session);

  // ----------------------------
  // แสดงรูปตัวอย่าง + เก็บ base64
  // ----------------------------
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (!file) {
      photoBase64 = "";
      photoPreview.style.display = "none";
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result; // data:image/...;base64,xxx
      photoPreview.src = base64;
      photoPreview.style.display = "block";
      photoBase64 = base64.split(",")[1] || "";
    };
    reader.readAsDataURL(file);
  });

  // ----------------------------
  // ปุ่ม Clock-in
  // ----------------------------
  btnClockIn.addEventListener("click", async () => {
    msg.style.display = "none";
    msg.textContent = "";
    msg.className = "small mt-3";

    // เช็ก session เผื่อโดนลบตอนเปิดหน้านานๆ
    session = getAuthSession();
    if (!session) {
      alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
      logout();
      return;
    }

    msg.textContent = "กำลังบันทึกเวลา...";
    msg.style.display = "block";

    // ⭐ STEP 2.2: ส่ง GPS (lat/lng) ไปพร้อม API
    const res = await apiClockIn({
      employeeId: session.employeeId || "",
      fullname: session.displayname || session.username,
      site: session.site || "",
      note: noteInput.value.trim(),
      photoBase64,
      lat: currentLat,   // ส่งไป GAS
      lng: currentLng,   // ส่งไป GAS
    });

    if (!res || res.status !== "success") {
      msg.textContent = (res && res.message) || "บันทึกเวลาไม่สำเร็จ";
      msg.classList.add("text-danger");
      return;
    }

    msg.textContent = `✅ บันทึกสำเร็จ เวลาเข้า ${res.data.time_in} (${res.data.date})`;
    msg.classList.add("text-success");

    // ปิดปุ่มไม่ให้กดซ้ำ
    btnClockIn.disabled = true;
    btnClockIn.classList.add("disabled");

    // ⭐ เด้งกลับหน้า Dashboard อัตโนมัติหลัง 1.5 วินาที
    setTimeout(() => {
      window.location.href = "dashboard_user.html";
    }, 1500);
  });

  // ----------------------------
  // ฟังก์ชันโหลดสถานะเวรปัจจุบัน
  // ----------------------------
  async function loadTodayStatus(session) {
    msg.style.display = "none";
    msg.textContent = "";
    msg.className = "small mt-3";

    msg.textContent = "กำลังตรวจสอบสถานะวันนี้...";
    msg.style.display = "block";

    try {
      const res = await apiGetTodayStatus(session.employeeId || "");

      if (!res || res.status !== "success") {
        msg.textContent = (res && res.message) || "ไม่สามารถตรวจสอบสถานะวันนี้ได้";
        msg.classList.add("text-danger");
        return;
      }

      const data = res.data || {};

      if (data.hasRecord) {
        // มีการลงเวลาในเวรนี้แล้ว → ปิดปุ่ม
        btnClockIn.disabled = true;
        btnClockIn.classList.add("disabled");

        const tIn  = data.time_in || "-";
        const date = data.dutyDate || "";
        msg.innerHTML = `✅ วันนี้คุณลงเวลาเข้าแล้ว<br>เวลา <strong>${tIn}</strong> น.<br>วันที่ <strong>${date}</strong>`;
        msg.classList.add("text-success");
      } else {
        msg.textContent = "ยังไม่ได้ลงเวลาเข้าในเวรนี้ คุณสามารถลงเวลาได้";
        msg.classList.add("text-muted");
      }
    } catch (err) {
      console.error(err);
      msg.textContent = "เกิดข้อผิดพลาดในการตรวจสอบสถานะวันนี้";
      msg.classList.add("text-danger");
    }
  }
});
