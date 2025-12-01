// js/login.js

document.addEventListener("DOMContentLoaded", () => {
  const btnLogin = document.getElementById("btnLogin");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const msg = document.getElementById("loginMessage");

  if (!btnLogin) {
    // กันกรณีไฟล์นี้ไปถูกโหลดในหน้าอื่น
    return;
  }

  btnLogin.addEventListener("click", async () => {
    msg.style.display = "none";
    msg.textContent = "";

    const username = (usernameInput.value || "").trim();
    const password = passwordInput.value || "";

    if (!username) {
      msg.textContent = "กรุณากรอกชื่อผู้ใช้";
      msg.style.display = "block";
      return;
    }

    try {
      const res = await apiLogin(username, password);

      if (!res || res.status !== "success") {
        msg.textContent =
          (res && res.message) || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่";
        msg.style.display = "block";
        return;
      }

      // บันทึก session
// หลัง apiLogin สำเร็จ
        saveAuthSession({
        username: res.username,
        displayname: res.fullname || res.username,
        role: res.role,
        employeeId: res.employeeId,
        site: res.site,
        zone: res.zone,
        });

      // redirect ตาม role
      if (res.role === "ADMIN") {
        location.href = "dashboard_admin.html";
      } else if (res.role === "SUPERUSER") {
        location.href = "dashboard_superuser.html";
      } else {
        // Default = USER
        location.href = "dashboard_user.html";
      }
    } catch (error) {
      console.error("Login error:", error);
      msg.textContent = "เกิดข้อผิดพลาดระหว่างการเข้าสู่ระบบ";
      msg.style.display = "block";
    }
  });

  // Enter เพื่อ login ก็ได้ (คุณจะใช้หรือไม่ใช้ก็ได้)
  usernameInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") btnLogin.click();
  });
  passwordInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") btnLogin.click();
  });
});
