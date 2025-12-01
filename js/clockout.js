// js/clockout.js

document.addEventListener("DOMContentLoaded", () => {
  // อนุญาตเฉพาะ USER
  requireRole(["USER"]);
  initDashboard(); // ให้ชื่อไปโชว์ใน #displayName

  const btnClockOut   = document.getElementById("btnClockOut");
  const noteInput     = document.getElementById("note");
  const photoInput    = document.getElementById("photoInput");
  const photoPreview  = document.getElementById("photoPreview");
  const msg           = document.getElementById("clockoutMessage");
  const dutySummary   = document.getElementById("dutySummary"); // ถ้ามีใน HTML

  let photoBase64 = "";
  let session = getAuthSession();

  if (!session) {
    alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
    logout();
    return;
  }

  // -----------------------------
  // โหลดสถานะเวรที่ "เปิดอยู่" ก่อน
  // -----------------------------
  loadOpenDuty(session.employeeId || "");

  async function loadOpenDuty(employeeId) {
    msg.style.display = "none";
    msg.className = "small mt-3";
    if (dutySummary) {
      dutySummary.style.display = "none";
    }

    // ปิดปุ่มไว้ก่อน จนกว่าจะรู้สถานะ
    btnClockOut.disabled = true;
    btnClockOut.classList.add("disabled");

    msg.textContent = "กำลังตรวจสอบเวรที่เปิดอยู่ของคุณ...";
    msg.classList.add("text-muted");
    msg.style.display = "block";

    try {
      const res = await apiGetTodayStatus(employeeId);

      if (!res || res.status !== "success") {
        msg.textContent =
          (res && res.message) || "ไม่สามารถตรวจสอบสถานะเวรวันนี้ได้";
        msg.classList.remove("text-muted");
        msg.classList.add("text-danger");
        return;
      }

      const data = res.data || {};

      if (!data.hasRecord) {
        // ยังไม่ลงเวลาเข้าเลย
        msg.textContent =
          "ไม่พบเวรที่เปิดอยู่ของคุณในวันนี้ (ยังไม่ได้ลงเวลาเข้า)";
        msg.classList.remove("text-muted");
        msg.classList.add("text-danger");
        return;
      }

      if (data.time_out) {
        // ลงเวลาออกไปแล้ว
        msg.textContent =
          "คุณได้ลงเวลาออกเวรนี้เรียบร้อยแล้ว เวลา " +
          (data.time_out || "-");
        msg.classList.remove("text-muted");
        msg.classList.add("text-success");
        return;
      }

      // มีเวรที่เปิดอยู่ (มี time_in แต่ยังไม่มี time_out)
      if (dutySummary) {
        let summary = "คุณลงเวลาเข้าไว้แล้ว เวลา " + (data.time_in || "-");
        if (data.site) {
          summary += " ที่ไซต์ " + data.site;
        }
        dutySummary.textContent = summary;
        dutySummary.style.display = "block";
      }

      msg.textContent = "กรุณาตรวจสอบข้อมูล และบันทึกเวลาออกเมื่อปิดเวร";
      msg.classList.remove("text-danger");
      msg.classList.add("text-muted");

      // เปิดให้กดบันทึกได้
      btnClockOut.disabled = false;
      btnClockOut.classList.remove("disabled");
    } catch (err) {
      console.error(err);
      msg.textContent = "เกิดข้อผิดพลาดในการตรวจสอบเวร: " + err.message;
      msg.classList.remove("text-muted");
      msg.classList.add("text-danger");
    }
  }

  // -----------------------------
  // แสดงรูปตัวอย่าง + เก็บ base64
  // -----------------------------
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (!file) {
      photoBase64 = "";
      photoPreview.style.display = "none";
      photoPreview.src = "";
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

  // -----------------------------
  // กดปุ่ม "บันทึกเวลาออก"
  // -----------------------------
  btnClockOut.addEventListener("click", async () => {
    msg.style.display = "none";
    msg.textContent = "";
    msg.className = "small mt-3";

    session = getAuthSession();
    if (!session) {
      alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
      logout();
      return;
    }

    btnClockOut.disabled = true;
    btnClockOut.classList.add("disabled");
    btnClockOut.textContent = "กำลังบันทึกเวลาออก...";

    const res = await apiClockOut({
      employeeId: session.employeeId || "",
      note: noteInput.value.trim(),
      photoBase64,
    });

    if (!res || res.status !== "success") {
      msg.textContent = (res && res.message) || "บันทึกเวลาออกไม่สำเร็จ";
      msg.classList.add("text-danger");
      msg.style.display = "block";

      // ให้ลองใหม่ได้
      btnClockOut.disabled = false;
      btnClockOut.classList.remove("disabled");
      btnClockOut.textContent = "บันทึกเวลาออก";
      return;
    }

    const tOut = res.data && res.data.time_out ? res.data.time_out : "";

    let text = "✅ บันทึกเวลาออกเรียบร้อย";
    if (tOut) text += ` เวลาออก ${tOut}`;

    msg.textContent = text;
    msg.classList.add("text-success");
    msg.style.display = "block";

    // ปิดปุ่มหลังบันทึกสำเร็จ
    btnClockOut.textContent = "บันทึกเวลาออกแล้ว";

     // 🟢 เด้งกลับหน้า Dashboard หลังจากแสดงข้อความสักครู่
    setTimeout(() => {
      window.location.href = "dashboard_user.html";
    }, 1500);
    
  });
});
