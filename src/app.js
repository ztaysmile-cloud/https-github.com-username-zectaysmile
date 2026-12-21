(() => {
  const idea = document.querySelector("#video-idea");
  const feedback = document.querySelector("#feedback");
  const generateButton = document.querySelector("#generate-preview");
  const optionButtons = [...document.querySelectorAll(".creation-option")];
  const menuButton = document.querySelector("#mobile-menu");
  const sidebar = document.querySelector("#sidebar");

  let selectedMode = "text";

  optionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedMode = button.dataset.mode;
      optionButtons.forEach((item) => item.classList.toggle("selected", item === button));
      feedback.textContent = selectedMode === "image"
        ? "เลือก Image to Video แล้ว — การอัปโหลดและเรนเดอร์จริงยังไม่เปิดใช้งาน"
        : "เลือก Text to Video แล้ว — พร้อมสร้างตัวอย่างแนวคิด";
    });
  });

  generateButton.addEventListener("click", () => {
    const prompt = idea.value.trim();
    if (!prompt) {
      feedback.textContent = "กรุณาใส่ไอเดียก่อนสร้าง Preview";
      idea.focus();
      return;
    }

    const ratio = document.querySelector("#ratio").value;
    const duration = document.querySelector("#duration").value;
    const language = document.querySelector("#language").value;
    feedback.textContent = `สร้าง Preview จำลองสำเร็จ · ${selectedMode === "text" ? "Text to Video" : "Image to Video"} · ${ratio} · ${duration} · ${language} — ไม่มีการเรียก API และไม่มีการใช้เครดิตจริง`;
  });

  menuButton.addEventListener("click", () => sidebar.classList.toggle("open"));
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 700px)").matches) sidebar.classList.remove("open");
    });
  });
})();