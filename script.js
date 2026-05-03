const root = document.documentElement;
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
const canvas = document.querySelector("#speed-canvas");
const ctx = canvas.getContext("2d");
const terminalOutput = document.querySelector("#terminal-output");
const blogForm = document.querySelector("#blog-form");
const blogCommand = document.querySelector("#blog-command");
const exportPosts = document.querySelector("#export-posts");

let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let ring = { x: pointer.x, y: pointer.y };
let lines = [];
const savedPosts = localStorage.getItem("sudhish-posts");
let posts = savedPosts ? JSON.parse(savedPosts) : [];

const starterPosts = [
  {
    title: "First boot",
    body: "This is where I will keep adding school memories, coding notes, chess thoughts, and League reflections.",
    date: "2026-01-01"
  },
  {
    title: "Head Boy year",
    body: "Leadership feels like staying readable under pressure: listen clearly, decide cleanly, and keep showing up.",
    date: "2026-02-12"
  }
];

if (!savedPosts) {
  posts = starterPosts;
  savePosts();
}

function savePosts() {
  localStorage.setItem("sudhish-posts", JSON.stringify(posts));
}

function setCanvasSize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lines = Array.from({ length: Math.floor(window.innerWidth / 18) }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    speed: 0.8 + Math.random() * 2.2,
    length: 30 + Math.random() * 110,
    alpha: 0.05 + Math.random() * 0.18
  }));
}

function drawSpeedLines() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (const line of lines) {
    ctx.strokeStyle = `rgba(182, 255, 36, ${line.alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(line.x, line.y);
    ctx.lineTo(line.x - line.length, line.y + line.length * 0.18);
    ctx.stroke();
    line.x += line.speed;
    line.y -= line.speed * 0.18;
    if (line.x > window.innerWidth + line.length) {
      line.x = -line.length;
      line.y = Math.random() * window.innerHeight;
    }
  }
  requestAnimationFrame(drawSpeedLines);
}

function animateCursor() {
  ring.x += (pointer.x - ring.x) * 0.18;
  ring.y += (pointer.y - ring.y) * 0.18;
  cursorDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;
  cursorRing.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateCursor);
}

window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY };
  root.style.setProperty("--mx", `${event.clientX}px`);
  root.style.setProperty("--my", `${event.clientY}px`);
});

document.querySelectorAll("a, button, input, .tilt-card").forEach((item) => {
  item.addEventListener("pointerenter", () => cursorRing.classList.add("is-active"));
  item.addEventListener("pointerleave", () => cursorRing.classList.remove("is-active"));
});

document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const bounds = card.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const rotateY = ((x / bounds.width) - 0.5) * 14;
    const rotateX = ((y / bounds.height) - 0.5) * -14;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.querySelectorAll(".magnetic").forEach((item) => {
  item.addEventListener("pointermove", (event) => {
    const bounds = item.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    item.style.transform = `translate(${x * 0.16}px, ${y * 0.22}px)`;
  });

  item.addEventListener("pointerleave", () => {
    item.style.transform = "";
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.14 });

document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

const countObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const number = entry.target;
    const target = Number(number.dataset.count);
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      number.textContent = Math.round(target * eased).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    countObserver.unobserve(number);
  }
}, { threshold: 0.5 });

document.querySelectorAll("[data-count]").forEach((number) => countObserver.observe(number));

function renderTerminal(extraLine = "") {
  const help = `
    <div class="terminal-line"><strong>commands</strong>: new title | body, list, clear, reset, help</div>
    <div class="terminal-line">Posts save in this browser automatically with localStorage.</div>
  `;
  const postHtml = posts.map((post, index) => `
    <article class="blog-post">
      <time>#${String(index + 1).padStart(2, "0")} / ${escapeHtml(post.date)}</time>
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.body)}</p>
    </article>
  `).join("");

  terminalOutput.innerHTML = `
    ${extraLine}
    ${help}
    ${postHtml}
  `;
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function runCommand(command) {
  const trimmed = command.trim();
  if (!trimmed || trimmed === "help" || trimmed === "list") {
    renderTerminal(`<div class="terminal-line"><strong>$</strong> ${escapeHtml(trimmed || "list")}</div>`);
    return;
  }

  if (trimmed === "clear") {
    posts = [];
    savePosts();
    renderTerminal(`<div class="terminal-line"><strong>cleared</strong> local blog posts.</div>`);
    return;
  }

  if (trimmed === "reset") {
    posts = starterPosts;
    savePosts();
    renderTerminal(`<div class="terminal-line"><strong>reset</strong> restored starter posts.</div>`);
    return;
  }

  if (trimmed.startsWith("new ")) {
    const entry = trimmed.slice(4);
    const [title, ...bodyParts] = entry.split("|");
    const body = bodyParts.join("|").trim();

    if (!title.trim() || !body) {
      renderTerminal(`<div class="terminal-line"><strong>error</strong> use: new title | body</div>`);
      return;
    }

    posts.unshift({
      title: title.trim(),
      body,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    });
    savePosts();
    renderTerminal(`<div class="terminal-line"><strong>saved</strong> ${escapeHtml(title.trim())}</div>`);
    return;
  }

  renderTerminal(`<div class="terminal-line"><strong>unknown command</strong> ${escapeHtml(trimmed)}. Type help.</div>`);
}

blogForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runCommand(blogCommand.value);
  blogCommand.value = "";
});

exportPosts.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(posts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sudhish-blog-posts.json";
  link.click();
  URL.revokeObjectURL(url);
});

setCanvasSize();
drawSpeedLines();
renderTerminal();

if (window.matchMedia("(pointer: fine)").matches) {
  animateCursor();
}

window.addEventListener("resize", setCanvasSize);
