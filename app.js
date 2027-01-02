const $ = (selector) => document.querySelector(selector);

const canvas = $("#previewCanvas");
const context = canvas.getContext("2d");
const state = {
  scenes: [],
  activeIndex: 0,
  isPlaying: false,
  playbackStart: 0,
  playbackPosition: 0,
  animationFrame: null,
  aspect: "portrait",
};

const palettes = [
  ["#15345b", "#e76f51", "#f4a261"],
  ["#0d3b66", "#1f8a70", "#f4d35e"],
  ["#2b2d42", "#ef476f", "#ffd166"],
  ["#14213d", "#fca311", "#e5e5e5"],
];

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function totalDuration() {
  return state.scenes.reduce((sum, scene) => sum + scene.duration, 0);
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

function setStatus(text) {
  $("#projectStatus").textContent = text;
}

function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function demoScenes(idea, style, duration) {
  const clean = idea.trim() || "เรื่องราวสุดสร้างสรรค์";
  const short = clean.length > 52 ? `${clean.slice(0, 49)}...` : clean;
  const count = duration <= 15 ? 3 : duration <= 30 ? 4 : duration <= 45 ? 5 : 6;
  const part = Math.max(3, Math.round(duration / count));
  const templates = [
    ["เปิดเรื่อง", `พบกับ ${short}`, "Hook"],
    ["สร้างแรงบันดาลใจ", "ใช้สิ่งธรรมดาให้กลายเป็นเรื่องที่น่าจดจำ", "Context"],
    ["เนื้อหาสำคัญ", "เล่าอย่างชัด กระชับ และเข้าใจได้ทันที", "Story"],
    ["มุมมองใหม่", "เน้นรายละเอียดที่คนดูคาดไม่ถึง", "Detail"],
    ["บทสรุป", "ชวนให้ลอง คิดต่อ และกลับมาพบกันอีกครั้ง", "Value"],
    ["ปิดท้าย", "ZECTAYSMILE AI — สร้างไอเดียให้เป็นวิดีโอ", "Call to Action"],
  ];
  return templates.slice(0, count).map((item, index) => ({
    title: item[0],
    text: item[1],
    label: item[2],
    duration: index === count - 1 ? duration - part * (count - 1) : part,
    palette: palettes[index % palettes.length],
    style,
  }));
}

function scenePrompt(idea, style, duration) {
  return `You are a short-video director. Create ${duration <= 30 ? 4 : 6} scenes as JSON only.
Return JSON array. Each item has title, text, label, duration.
Duration total must be ${duration} seconds.
Topic: ${idea}
Style: ${style}
Keep text concise and suitable for Thai social-video subtitles.`;
}

async function callProvider(prompt) {
  const provider = $("#providerInput").value;
  if (provider === "demo") throw new Error("DEMO");

  const key = $("#apiKeyInput").value.trim();
  if (!key) throw new Error("กรุณาใส่ API key");

  const model = $("#modelInput").value.trim();
  if (provider === "gemini") {
    const chosenModel = model || "gemini-2.0-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${chosenModel}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    if (!response.ok) throw new Error(`Gemini error: ${await response.text()}`);
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.map((part) => part.text).join("") || "";
  }

  if (provider === "openai") {
    const endpoint = $("#endpointInput").value.trim() || "https://api.openai.com/v1";
    const response = await fetch(`${endpoint.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: model || "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });
    if (!response.ok) throw new Error(`OpenAI error: ${await response.text()}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }

  if (provider === "anthropic") {
    const endpoint = $("#endpointInput").value.trim();
    if (!endpoint) throw new Error("Anthropic ต้องระบุ proxy/compatible endpoint");
    const response = await fetch(`${endpoint.replace(/\/$/, "")}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: model || "claude-3-5-haiku-latest",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!response.ok) throw new Error(`Anthropic error: ${await response.text()}`);
    const data = await response.json();
    return data.content?.map((item) => item.text).join("") || "";
  }
}

function parseScenes(raw, idea, style, duration) {
  const jsonStart = raw.indexOf("[");
  const jsonEnd = raw.lastIndexOf("]");
  if (jsonStart >= 0 && jsonEnd > jsonStart) raw = raw.slice(jsonStart, jsonEnd + 1);
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Invalid scene list");
    let remaining = duration;
    return parsed.slice(0, 8).map((scene, index, scenes) => {
      const durationValue = index === scenes.length - 1
        ? remaining
        : Math.max(3, Math.min(remaining - (scenes.length - index - 1) * 3, Number(scene.duration) || 5));
      remaining -= durationValue;
      return {
        title: String(scene.title || `ฉาก ${index + 1}`).slice(0, 50),
        text: String(scene.text || "").slice(0, 120),
        label: String(scene.label || `Scene ${index + 1}`).slice(0, 30),
        duration: durationValue,
        palette: palettes[index % palettes.length],
        style,
      };
    });
  } catch {
    return demoScenes(idea, style, duration);
  }
}

async function generateProject() {
  const idea = $("#ideaInput").value.trim();
  const style = $("#styleInput").value;
  const duration = Number($("#durationInput").value);
  if (!idea) {
    $("#ideaInput").focus();
    showToast("กรอกไอเดียวิดีโอก่อน");
    return;
  }

  setStatus("กำลังประพันธ์...");
  $("#generateButton").disabled = true;
  try {
    let raw = "";
    try {
      raw = await callProvider(scenePrompt(idea, style, duration));
    } catch (error) {
      if (error.message !== "DEMO") throw error;
    }
    state.scenes = raw ? parseScenes(raw, idea, style, duration) : demoScenes(idea, style, duration);
    state.activeIndex = 0;
    state.playbackPosition = 0;
    $(".stage-panel").classList.add("has-project");
    saveProject();
    renderSceneList();
    drawScene(0);
    setStatus("พร้อมส่งออก");
    showToast("สร้าง storyboard สำเร็จ");
  } catch (error) {
    setStatus("เกิดข้อผิดพลาด");
    showToast(error.message);
  } finally {
    $("#generateButton").disabled = false;
  }
}

function sceneStart(index) {
  return state.scenes.slice(0, index).reduce((sum, scene) => sum + scene.duration, 0);
}

function sceneAtTime(position) {
  let cursor = 0;
  for (let index = 0; index < state.scenes.length; index += 1) {
    cursor += state.scenes[index].duration;
    if (position < cursor) return { index, localTime: position - (cursor - state.scenes[index].duration) };
  }
  return { index: Math.max(0, state.scenes.length - 1), localTime: 0 };
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function drawScene(position, exportMode = false) {
  if (!state.scenes.length) {
    drawEmptyCanvas();
    return;
  }
  const found = typeof position === "number" ? sceneAtTime(position) : { index: position, localTime: 0 };
  const index = found.index;
  const scene = state.scenes[index];
  state.activeIndex = index;
  const width = canvas.width;
  const height = canvas.height;
  const portrait = height > width;

  const [dark, mid, bright] = scene.palette;
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, dark);
  gradient.addColorStop(.65, mid);
  gradient.addColorStop(1, bright);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.globalAlpha = .12;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(width * .84, height * .16, Math.min(width, height) * .36, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(width * .14, height * .91, Math.min(width, height) * .44, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  context.fillStyle = "rgba(5, 5, 8, .38)";
  context.fillRect(0, 0, width, height);

  const progress = Math.min(1, found.localTime / Math.max(1, scene.duration));
  context.fillStyle = bright;
  context.fillRect(width * .07, height * .12, width * .12 * (1 - progress), Math.max(5, width * .008));

  context.fillStyle = "rgba(255,255,255,.78)";
  context.font = `700 ${portrait ? 18 : 24}px Inter, sans-serif`;
  context.letterSpacing = "4px";
  context.fillText(scene.label.toUpperCase(), width * .07, height * .18);

  context.fillStyle = "#ffffff";
  context.font = `800 ${portrait ? 48 : 64}px Inter, sans-serif`;
  wrapText(context, scene.title, width * .07, height * (portrait ? .36 : .34), width * .84, portrait ? 64 : 76);

  context.fillStyle = "rgba(255,255,255,.88)";
  context.font = `500 ${portrait ? 27 : 34}px Inter, sans-serif`;
  wrapText(context, scene.text, width * .07, height * (portrait ? .62 : .61), width * .84, portrait ? 42 : 48);

  context.fillStyle = "rgba(255,255,255,.88)";
  context.font = `800 ${portrait ? 18 : 22}px Inter, sans-serif`;
  context.textAlign = "right";
  context.fillText("ZECTAYSMILE AI", width * .93, height * .92);
  context.textAlign = "left";

  context.fillStyle = "rgba(255,255,255,.6)";
  context.font = `600 ${portrait ? 16 : 20}px Inter, sans-serif`;
  context.fillText(`${String(index + 1).padStart(2, "0")} / ${String(state.scenes.length).padStart(2, "0")}`, width * .07, height * .92);

  if (exportMode) {
    context.fillStyle = "rgba(0,0,0,.18)";
    context.fillRect(0, height - height * .04, width, height * .04);
  }

  updateTimeline();
  document.querySelectorAll(".scene-card").forEach((card, cardIndex) => {
    card.classList.toggle("active", cardIndex === index);
  });
}

function drawEmptyCanvas() {
  const width = canvas.width;
  const height = canvas.height;
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#191921");
  gradient.addColorStop(1, "#29212a");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#ffffff";
  context.font = `800 ${Math.round(width * .07)}px Inter, sans-serif`;
  context.textAlign = "center";
  context.fillText("ZECTAYSMILE AI", width / 2, height * .46);
  context.fillStyle = "#9a9aa3";
  context.font = `500 ${Math.round(width * .033)}px Inter, sans-serif`;
  context.fillText("กรอกไอเดีย แล้วกดสร้างด้วย AI", width / 2, height * .52);
  context.textAlign = "left";
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split("");
  let line = "";
  let row = 0;
  for (const char of words) {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = char;
      row += 1;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
}

function renderSceneList() {
  const list = $("#sceneList");
  list.innerHTML = "";
  state.scenes.forEach((scene, index) => {
    const card = document.createElement("article");
    card.className = `scene-card ${index === state.activeIndex ? "active" : ""}`;
    card.innerHTML = `
      <div class="scene-thumb" style="background:linear-gradient(135deg,${scene.palette[0]},${scene.palette[1]})"></div>
      <button class="scene-info" type="button" data-index="${index}" style="border:0;background:transparent;color:inherit;text-align:left;padding:0">
        <strong>${escapeHtml(scene.title)}</strong>
        <span>${scene.duration}s · ${escapeHtml(scene.label)}</span>
      </button>
      <button class="scene-delete" type="button" data-delete="${index}" title="ลบฉาก">×</button>
    `;
    list.appendChild(card);
  });
  $("#sceneCounter").textContent = `${state.scenes.length} scenes`;
  $("#timeLabel").textContent = `00:00 / ${formatTime(totalDuration())}`;
  list.querySelectorAll(".scene-info").forEach((button) => {
    button.addEventListener("click", () => seekTo(sceneStart(Number(button.dataset.index))));
  });
  list.querySelectorAll(".scene-delete").forEach((button) => {
    button.addEventListener("click", () => deleteScene(Number(button.dataset.delete)));
  });
}

function deleteScene(index) {
  if (state.scenes.length <= 1) {
    showToast("ต้องมีอย่างน้อยหนึ่งฉาก");
    return;
  }
  state.scenes.splice(index, 1);
  state.activeIndex = Math.min(index, state.scenes.length - 1);
  state.playbackPosition = sceneStart(state.activeIndex);
  saveProject();
  renderSceneList();
  drawScene(state.playbackPosition);
}

function addScene() {
  const duration = totalDuration() ? Math.max(3, 30 - totalDuration()) : 5;
  state.scenes.push({
    title: `ฉาก ${state.scenes.length + 1}`,
    text: "เพิ่มเนื้อหาให้ภาพและการเล่าเรื่อง",
    label: "New Scene",
    duration: duration > 0 ? duration : 5,
    palette: palettes[state.scenes.length % palettes.length],
    style: "Modern",
  });
  saveProject();
  $(".stage-panel").classList.add("has-project");
  renderSceneList();
  seekTo(sceneStart(state.scenes.length - 1));
}

function seekTo(position) {
  state.playbackPosition = Math.max(0, Math.min(position, totalDuration()));
  drawScene(state.playbackPosition);
  updateTimeline();
}

function updateTimeline() {
  const duration = totalDuration();
  $("#timelineInput").value = duration ? (state.playbackPosition / duration) * 100 : 0;
  $("#timeLabel").textContent = `${formatTime(state.playbackPosition)} / ${formatTime(duration)}`;
  $("#timeLabel").dataset.end = formatTime(duration);
}

function togglePlay() {
  if (!state.scenes.length) return;
  state.isPlaying = !state.isPlaying;
  $("#playButton").textContent = state.isPlaying ? "Ⅱ" : "▶";
  if (state.isPlaying) {
    if (state.playbackPosition >= totalDuration()) state.playbackPosition = 0;
    state.playbackStart = performance.now() - state.playbackPosition * 1000;
    state.animationFrame = requestAnimationFrame(playbackLoop);
  } else {
    cancelAnimationFrame(state.animationFrame);
  }
}

function playbackLoop(now) {
  if (!state.isPlaying) return;
  state.playbackPosition = (now - state.playbackStart) / 1000;
  if (state.playbackPosition >= totalDuration()) {
    state.playbackPosition = totalDuration();
    state.isPlaying = false;
    $("#playButton").textContent = "▶";
    drawScene(state.playbackPosition);
    updateTimeline();
    return;
  }
  drawScene(state.playbackPosition);
  state.animationFrame = requestAnimationFrame(playbackLoop);
}

function speakScene() {
  if (!state.scenes.length || !("speechSynthesis" in window)) {
    showToast("เบราว์เซอร์นี้ไม่รองรับการบรรยาย");
    return;
  }
  speechSynthesis.cancel();
  const scene = state.scenes[state.activeIndex];
  const utterance = new SpeechSynthesisUtterance(`${scene.title}. ${scene.text}`);
  utterance.lang = "th-TH";
  utterance.rate = 1;
  speechSynthesis.speak(utterance);
}

async function exportVideo() {
  if (!state.scenes.length) {
    showToast("สร้างฉากก่อนส่งออก");
    return;
  }
  if (!("MediaRecorder" in window) || !("captureStream" in canvas)) {
    showToast("เบราว์เซอร์นี้ไม่รองรับการส่งออกวิดีโอ");
    return;
  }
  const mimeTypes = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4",
  ];
  const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) {
    showToast("เบราว์เซอร์นี้ไม่รองรับการส่งออกวิดีโอ");
    return;
  }

  setStatus("กำลังส่งออก...");
  $("#exportButton").disabled = true;
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5_000_000 });
  const chunks = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size) chunks.push(event.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zectaysmile-ai-video.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("ส่งออกสำเร็จ");
    $("#exportButton").disabled = false;
  };

  recorder.start();
  for (let index = 0; index < state.scenes.length; index += 1) {
    const scene = state.scenes[index];
    const started = performance.now();
    const sceneEnd = started + scene.duration * 1000;
    while (performance.now() < sceneEnd) {
      const elapsed = (performance.now() - started) / 1000;
      const position = sceneStart(index) + elapsed;
      drawScene(position, true);
      await new Promise((resolve) => setTimeout(resolve, 33));
    }
  }
  recorder.stop();
  stream.getTracks().forEach((track) => track.stop());
  seekTo(0);
}

function saveProject() {
  const project = {
    idea: $("#ideaInput").value,
    style: $("#styleInput").value,
    duration: $("#durationInput").value,
    provider: $("#providerInput").value,
    model: $("#modelInput").value,
    endpoint: $("#endpointInput").value,
    aspect: state.aspect,
    scenes: state.scenes,
  };
  localStorage.setItem("zectaysmile-project", JSON.stringify(project));
  localStorage.setItem("zectaysmile-provider-key", $("#apiKeyInput").value);
}

function loadProject() {
  const raw = localStorage.getItem("zectaysmile-project");
  if (!raw) return;
  try {
    const project = JSON.parse(raw);
    $("#ideaInput").value = project.idea || "";
    $("#styleInput").value = project.style || "Modern";
    $("#durationInput").value = project.duration || "30";
    $("#providerInput").value = project.provider || "demo";
    $("#modelInput").value = project.model || "";
    $("#endpointInput").value = project.endpoint || "";
    state.scenes = Array.isArray(project.scenes) ? project.scenes : [];
    setAspect(project.aspect === "landscape" ? "landscape" : "portrait", false);
  } catch {
    localStorage.removeItem("zectaysmile-project");
  }
  $("#apiKeyInput").value = localStorage.getItem("zectaysmile-provider-key") || "";
  $(".stage-panel").classList.toggle("has-project", state.scenes.length > 0);
}

function resetProject() {
  if (!confirm("เริ่มโปรเจกต์ใหม่ล้างฉากและข้อความปัจจุบันหรือไม่?")) return;
  state.scenes = [];
  state.activeIndex = 0;
  state.playbackPosition = 0;
  $("#ideaInput").value = "";
  $("#providerInput").value = "demo";
  $("#apiKeyInput").value = "";
  localStorage.removeItem("zectaysmile-project");
  localStorage.removeItem("zectaysmile-provider-key");
  $(".stage-panel").classList.remove("has-project");
  renderSceneList();
  drawEmptyCanvas();
  setStatus("Ready");
}

let deferredInstallPrompt = null;
const installDialog = $("#installHelp");
const installButtons = [$("#installButton"), $("#mobileInstallButton")];

function openInstallHelp() {
  const instructions = $("#installInstructions");
  const confirmButton = $("#confirmInstallButton");
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  confirmButton.hidden = !deferredInstallPrompt;
  if (deferredInstallPrompt) {
    instructions.textContent = "ติดตั้งแอปลงในอุปกรณ์เพื่อเปิดใช้งานจากหน้าจอหลักได้ทันที";
  } else if (isAppleMobile) {
    instructions.textContent = "บน iPhone หรือ iPad: แตะปุ่มแชร์ใน Safari แล้วเลือก “เพิ่มไปยังหน้าจอโฮม” จากนั้นแตะ “เพิ่ม”";
  } else if (/Android/i.test(navigator.userAgent)) {
    instructions.textContent = "เปิดเมนู ⋮ ใน Chrome แล้วเลือก “ติดตั้งแอป” หรือ “เพิ่มไปยังหน้าจอหลัก”";
  } else {
    instructions.textContent = "ใน Chrome หรือ Edge เลือกไอคอนติดตั้งในแถบที่อยู่ หรือเปิดเมนูเบราว์เซอร์แล้วเลือก “ติดตั้ง ZectaySmile AI”";
  }
  installDialog.showModal();
}

async function installApp() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installDialog.close();
}

$("#generateButton").addEventListener("click", generateProject);
$("#playButton").addEventListener("click", togglePlay);
$("#voiceButton").addEventListener("click", speakScene);
$("#exportButton").addEventListener("click", exportVideo);
$("#addSceneButton").addEventListener("click", addScene);
$("#resetButton").addEventListener("click", resetProject);
$("#timelineInput").addEventListener("input", (event) => seekTo((Number(event.target.value) / 100) * totalDuration()));
document.querySelectorAll(".aspect-button").forEach((button) => {
  button.addEventListener("click", () => {
    setAspect(button.dataset.aspect);
    saveProject();
  });
  $("#durationInput").addEventListener("change", () => {
    $(".mobile-brand small").textContent =
      `CREATIVE STUDIO · ${state.aspect === "portrait" ? "9:16" : "16:9"} / ${$("#durationInput").value} SEC`;
    saveProject();
  });
});
["ideaInput", "styleInput", "durationInput", "providerInput", "modelInput", "endpointInput", "apiKeyInput"].forEach((id) => {
  $(`#${id}`).addEventListener("change", saveProject);
});

$("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("zectaysmile-theme", document.body.classList.contains("light") ? "light" : "dark");
});
installButtons.forEach((button) => button.addEventListener("click", openInstallHelp));
$("#confirmInstallButton").addEventListener("click", installApp);
$("#mobileResetButton").addEventListener("click", () => $("#resetButton").click());
$("#mobileHomeButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("#mobileScenesButton").addEventListener("click", () => $("#sceneList").scrollIntoView({ behavior: "smooth", block: "center" }));

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});
window.addEventListener("appinstalled", () => {
  installButtons.forEach((button) => { button.hidden = true; });
  showToast("ติดตั้งแอปเรียบร้อย");
});

loadProject();
if (localStorage.getItem("zectaysmile-theme") === "light") document.body.classList.add("light");
renderSceneList();
if (state.scenes.length) drawScene(0);
else drawEmptyCanvas();
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) {
  installButtons.forEach((button) => { button.hidden = true; });
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}

function setAspect(aspect, redraw = true) {
  state.aspect = aspect === "landscape" ? "landscape" : "portrait";
  canvas.width = state.aspect === "portrait" ? 720 : 1280;
  canvas.height = state.aspect === "portrait" ? 1280 : 720;
  document.querySelectorAll(".aspect-button").forEach((button) => {
    const selected = button.dataset.aspect === state.aspect;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelector(".mobile-brand small").textContent =
    `CREATIVE STUDIO · ${state.aspect === "portrait" ? "9:16" : "16:9"} / ${$("#durationInput").value} SEC`;
  if (redraw) {
    if (state.scenes.length) drawScene(state.playbackPosition);
    else drawEmptyCanvas();
  }
}
