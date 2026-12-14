const views = {
  home: { title: "جاهزة لمغامرة جديدة؟" },
  learn: { title: "تعلم الحروف" },
  quiz: { title: "تحدي الأرقام" },
  draw: { title: "استديو الرسم" }
};

function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `${name}-view`));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === name));
  document.getElementById("page-title").textContent = views[name].title;
  if (name === "draw") requestAnimationFrame(resizeCanvas);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(el => {
  el.addEventListener("click", () => showView(el.dataset.view));
});

const letters = [
  { letter:"ب", word:"بطة", desc:"الحرف «باء» نسمعه في كلمة «بطة».", sound:"باء — ب" },
  { letter:"ت", word:"تفاحة", desc:"الحرف «تاء» نسمعه في كلمة «تفاحة».", sound:"تاء — ت" },
  { letter:"ث", word:"ثعلب", desc:"الحرف «ثاء» نسمعه في كلمة «ثعلب».", sound:"ثاء — ث" },
  { letter:"ج", word:"جمل", desc:"الحرف «جيم» نسمعه في كلمة «جمل».", sound:"جيم — ج" },
  { letter:"م", word:"موز", desc:"الحرف «ميم» نسمعه في كلمة «موز».", sound:"ميم — م" }
];
let letterIndex = 0;

function renderLetter() {
  const item = letters[letterIndex];
  document.getElementById("learn-letter").textContent = item.letter;
  document.getElementById("learn-word").textContent = item.word;
  document.getElementById("letter-description").textContent = item.desc;
  document.getElementById("letter-sound").textContent = item.sound;
  const options = document.getElementById("letter-options");
  options.innerHTML = "";
  letters.forEach((l, i) => {
    const b = document.createElement("button");
    b.className = "letter-option" + (i === letterIndex ? " active" : "");
    b.textContent = l.letter;
    b.onclick = () => { letterIndex = i; renderLetter(); };
    options.appendChild(b);
  });
}
document.querySelectorAll(".next-letter").forEach(b => b.addEventListener("click", () => {
  letterIndex = (letterIndex + 1) % letters.length;
  renderLetter();
}));
document.querySelectorAll(".prev-letter").forEach(b => b.addEventListener("click", () => {
  letterIndex = (letterIndex - 1 + letters.length) % letters.length;
  renderLetter();
}));
document.querySelector(".hear-word").addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    const utterance = new SpeechSynthesisUtterance(letters[letterIndex].letter + " " + letters[letterIndex].word);
    utterance.lang = "ar-SA";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }
});
renderLetter();

const quizData = [
  { question:"كم عدد التفاحات؟", icon:"🍎", count:3, answers:[2,3,5] },
  { question:"كم عدد النجوم؟", icon:"⭐", count:5, answers:[4,5,6] },
  { question:"كم عدد الفراشات؟", icon:"🦋", count:4, answers:[3,4,7] }
];
let quizIndex = 0;
function renderQuiz() {
  const q = quizData[quizIndex];
  document.getElementById("quiz-step").textContent = `السؤال ${quizIndex + 1} من ${quizData.length}`;
  document.getElementById("quiz-bar").style.width = `${((quizIndex + 1) / quizData.length) * 100}%`;
  document.getElementById("quiz-question").textContent = q.question;
  document.getElementById("quiz-illustration").textContent = Array(q.count).fill(q.icon).join(" ");
  document.getElementById("quiz-message").textContent = "";
  const grid = document.getElementById("answer-grid");
  grid.innerHTML = "";
  q.answers.forEach(answer => {
    const b = document.createElement("button");
    b.className = "answer-button";
    b.textContent = answer;
    b.onclick = () => {
      if (answer === q.count) {
        b.classList.add("correct");
        document.getElementById("quiz-message").textContent = "أحسنت! إجابة رائعة 🌟";
        setTimeout(() => {
          quizIndex = (quizIndex + 1) % quizData.length;
          renderQuiz();
        }, 850);
      } else {
        b.classList.add("wrong");
        document.getElementById("quiz-message").textContent = "قوليّ مرة أخرى 💛";
        setTimeout(() => b.classList.remove("wrong"), 500);
      }
    };
    grid.appendChild(b);
  });
}
renderQuiz();

const canvas = document.getElementById("drawing-canvas");
const ctx = canvas.getContext("2d");
let drawing = false;
let currentColor = "#4f46dc";
let currentTool = "pen";

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const snapshot = canvas.width ? canvas.toDataURL() : null;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (snapshot) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
    img.src = snapshot;
  }
}
function point(e) {
  const rect = canvas.getBoundingClientRect();
  const source = e.touches ? e.touches[0] : e;
  return { x: source.clientX - rect.left, y: source.clientY - rect.top };
}
canvas.addEventListener("pointerdown", e => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  const p = point(e);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
});
canvas.addEventListener("pointermove", e => {
  if (!drawing) return;
  const p = point(e);
  ctx.strokeStyle = currentTool === "eraser" ? "#ffffff" : currentColor;
  ctx.lineWidth = currentTool === "eraser" ? 24 : Number(document.getElementById("brush-size").value);
  ctx.lineTo(p.x, p.y);
  ctx.stroke();
});
canvas.addEventListener("pointerup", () => drawing = false);
canvas.addEventListener("pointerleave", () => drawing = false);

document.querySelectorAll(".tool").forEach(t => t.addEventListener("click", () => {
  document.querySelectorAll(".tool").forEach(x => x.classList.remove("active"));
  t.classList.add("active");
  currentTool = t.dataset.tool;
}));
document.querySelectorAll(".color").forEach(c => c.addEventListener("click", () => {
  document.querySelectorAll(".color").forEach(x => x.classList.remove("active"));
  c.classList.add("active");
  currentColor = c.dataset.color;
  currentTool = "pen";
  document.querySelectorAll(".tool").forEach(x => x.classList.toggle("active", x.dataset.tool === "pen"));
}));
document.getElementById("clear-canvas").addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  showToast("تم مسح اللوحة");
});
document.getElementById("save-canvas").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "رسمي.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("تم حفظ رسمك!");
});

document.querySelector(".sound-toggle").addEventListener("click", () => {
  document.querySelector(".sound-toggle").classList.toggle("muted");
  showToast(document.querySelector(".sound-toggle").classList.contains("muted") ? "تم إيقاف الصوت" : "الصوت يعمل");
});
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

window.addEventListener("resize", () => {
  if (document.getElementById("draw-view").classList.contains("active")) resizeCanvas();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
