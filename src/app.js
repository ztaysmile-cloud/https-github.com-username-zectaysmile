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
    if (!idea.value.trim()) {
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

  // Local-only storyboard editor: edits live in this browser session and are not uploaded.
  const scenes = [
    { name:"เปิดตัวแบรนด์", title:"Zectaysmile AI", caption:"เทคโนโลยีอัจฉริยะ เพื่อโลกดิจิทัลยุคใหม่", visual:"โลโก้ Zectaysmile ปรากฏกลางฉาก แสงสีม่วงและน้ำเงิน พร้อมเส้นแสงดิจิทัล", kicker:"THE FUTURE STARTS NOW", duration:5 },
    { name:"AI Agent", title:"AI AGENT", caption:"ผู้ช่วยอัจฉริยะ ทำงานแทนคุณได้อย่างเป็นระบบ", visual:"ภาพอินเทอร์เฟซ Agent และโหนดข้อมูลเชื่อมต่อกัน", kicker:"INTELLIGENCE IN ACTION", duration:7 },
    { name:"Web3 Ecosystem", title:"WEB3 ECOSYSTEM", caption:"เชื่อมต่อ Blockchain, NFT และ Wallet ในระบบเดียว", visual:"เครือข่ายบล็อกเชนและสัญลักษณ์สินทรัพย์ดิจิทัลเคลื่อนไหว", kicker:"CONNECTED BY WEB3", duration:8 },
    { name:"Automation", title:"SMART AUTOMATION", caption:"จัดการ Workflow และข้อมูลได้อย่างมีประสิทธิภาพ", visual:"แดชบอร์ดแสดง Workflow และสถานะการทำงานแบบเรียลไทม์", kicker:"WORKFLOWS REIMAGINED", duration:6 },
    { name:"ปิดท้ายและ CTA", title:"BUILD WITH ZECTAYSMILE", caption:"เริ่มต้นสร้างอนาคตดิจิทัลไปด้วยกัน", visual:"โลโก้และข้อความเชิญชวนปรากฏบนฉากหลังแบบไล่เฉดสี", kicker:"YOUR NEXT CHAPTER", duration:4 }
  ];
  const originalScenes = scenes.map((scene) => ({...scene}));
  const sceneList = document.querySelector("#scene-list");
  const sceneButtons = [...document.querySelectorAll(".scene-card")];
  const titleInput = document.querySelector("#scene-title");
  const captionInput = document.querySelector("#scene-caption");
  const visualInput = document.querySelector("#scene-visual");
  const durationSelect = document.querySelector("#scene-duration");
  const subtitleToggle = document.querySelector("#subtitle-toggle");
  const sceneName = document.querySelector("#active-scene-name");
  const sceneNumber = document.querySelector("#active-scene-number");
  const canvasTitle = document.querySelector("#canvas-title");
  const canvasCaption = document.querySelector("#canvas-caption");
  const canvasKicker = document.querySelector("#canvas-kicker");
  const canvasTimestamp = document.querySelector("#canvas-timestamp");
  const editorFeedback = document.querySelector("#editor-feedback");
  const sceneCount = document.querySelector("#scene-count");
  let activeScene = 0;
  let subtitlesVisible = true;

  const timeLabel = (seconds) => `00:${String(seconds).padStart(2, "0")}`;
  const sceneRange = (index) => {
    const start = scenes.slice(0, index).reduce((sum, scene) => sum + scene.duration, 0);
    return `${timeLabel(start)} – ${timeLabel(start + scenes[index].duration)}`;
  };
  const totalDuration = () => scenes.reduce((sum, scene) => sum + scene.duration, 0);

  function updateTimeline() {
    sceneButtons.forEach((button, index) => {
      button.classList.toggle("active", index === activeScene);
      button.querySelector(".scene-meta small").textContent = sceneRange(index);
    });
    sceneCount.textContent = `${scenes.length} ฉาก`;
    document.querySelector(".timeline-footer span:last-child").textContent = `${totalDuration()} วินาที`;
  }

  function renderScene() {
    const scene = scenes[activeScene];
    sceneName.textContent = scene.name;
    sceneNumber.textContent = String(activeScene + 1).padStart(2, "0");
    titleInput.value = scene.title;
    captionInput.value = scene.caption;
    visualInput.value = scene.visual;
    durationSelect.value = String(scene.duration);
    subtitleToggle.checked = subtitlesVisible;
    canvasTitle.textContent = scene.title || " ";
    canvasCaption.textContent = scene.caption;
    canvasCaption.classList.toggle("hidden-caption", !subtitlesVisible);
    canvasKicker.textContent = scene.kicker;
    canvasTimestamp.textContent = sceneRange(activeScene);
    updateTimeline();
  }

  function saveActiveScene() {
    const scene = scenes[activeScene];
    scene.title = titleInput.value;
    scene.caption = captionInput.value;
    scene.visual = visualInput.value;
    canvasTitle.textContent = scene.title || " ";
    canvasCaption.textContent = scene.caption;
    canvasCaption.classList.toggle("hidden-caption", !subtitlesVisible);
    editorFeedback.textContent = "อัปเดตตัวอย่างบนหน้าจอแล้ว · ยังไม่บันทึกขึ้นเซิร์ฟเวอร์";
  }

  sceneButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeScene = Number(button.dataset.scene);
      renderScene();
    });
  });
  [titleInput, captionInput, visualInput].forEach((field) => {
    field.addEventListener("input", saveActiveScene);
  });
  durationSelect.addEventListener("change", () => {
    scenes[activeScene].duration = Number(durationSelect.value);
    canvasTimestamp.textContent = sceneRange(activeScene);
    updateTimeline();
    editorFeedback.textContent = `ปรับความยาวฉากแล้ว · รวมทั้งโปรเจกต์ ${totalDuration()} วินาที`;
  });
  subtitleToggle.addEventListener("change", () => {
    subtitlesVisible = subtitleToggle.checked;
    canvasCaption.classList.toggle("hidden-caption", !subtitlesVisible);
    editorFeedback.textContent = subtitlesVisible ? "เปิดการแสดงคำบรรยายแล้ว" : "ซ่อนคำบรรยายใน Preview แล้ว";
  });
  document.querySelector("#preview-next").addEventListener("click", () => {
    activeScene = (activeScene + 1) % scenes.length;
    renderScene();
  });
  document.querySelector("#reset-scene").addEventListener("click", () => {
    scenes[activeScene] = {...originalScenes[activeScene]};
    subtitlesVisible = true;
    renderScene();
    editorFeedback.textContent = "คืนค่าเริ่มต้นของฉากนี้แล้ว";
  });

  renderScene();
})();