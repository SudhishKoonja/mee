const body = document.body;
const dot = document.querySelector(".cursor-dot");
const ring = document.querySelector(".cursor-ring");
const themeToggle = document.querySelector(".theme-toggle");
const logoUnlock = document.getElementById("logoUnlock");
const modePill = document.getElementById("modePill");

const countries = {
  Mauritius: { lat: -20.2, lon: 57.5 },
  India: { lat: 20.6, lon: 78.9 },
  "United Kingdom": { lat: 55.4, lon: -3.4 },
  France: { lat: 46.2, lon: 2.2 },
  Japan: { lat: 36.2, lon: 138.2 },
  "United States": { lat: 37.1, lon: -95.7 },
  "South Korea": { lat: 35.9, lon: 127.8 }
};

const starterPosts = [
  "write: rebuilt the website around cleaner motion, sharper spacing, and a terminal brain.",
  "write: Modern College 2019 to 2026 feels like a whole operating system update."
];

const starterReviews = [
  {
    year: 2026,
    growth: 9,
    joy: 8,
    focus: 9,
    note: "Head Boy year. More responsibility, more pressure, and more proof that composure matters."
  },
  {
    year: 2025,
    growth: 8,
    joy: 8,
    focus: 7,
    note: "A building year: code, chess ideas, better habits, and figuring out what deserves attention."
  }
];

const starterPeople = [
  {
    name: "Add someone",
    role: "Close person",
    note: "Use this wall for the people who make life better, calmer, sharper, or funnier."
  }
];

const wallState = {
  reviews: getStore("sudhish-reviews", starterReviews),
  people: getStore("sudhish-people", starterPeople)
};

function getStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function setStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getAdminKey() {
  return localStorage.getItem("sudhish-wall-admin-key") || "";
}

function setAdminKey(value) {
  if (value) localStorage.setItem("sudhish-wall-admin-key", value);
}

async function loadWallFromApi() {
  try {
    const response = await fetch("/api/wall", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Wall API unavailable");
    const data = await response.json();
    wallState.reviews = Array.isArray(data.reviews) ? data.reviews : [];
    wallState.people = Array.isArray(data.people) ? data.people : [];
    persistWallState();
    renderAllWallSurfaces();
    return true;
  } catch {
    renderAllWallSurfaces();
    return false;
  }
}

async function saveWallItem(kind, payload) {
  const headers = { "Content-Type": "application/json" };
  const adminKey = getAdminKey();
  if (adminKey) headers["x-wall-admin-key"] = adminKey;

  let response = await fetch("/api/wall", {
    method: "POST",
    headers,
    body: JSON.stringify({ kind, payload })
  });

  if (response.status === 401) {
    const entered = window.prompt("Enter your wall admin key to save this on Vercel Postgres:");
    if (!entered) throw new Error("Admin key required");
    setAdminKey(entered);
    response = await fetch("/api/wall", {
      method: "POST",
      headers: { ...headers, "x-wall-admin-key": entered },
      body: JSON.stringify({ kind, payload })
    });
  }

  if (!response.ok) throw new Error("Could not save to database");
  await loadWallFromApi();
}

function persistWallState() {
  setStore("sudhish-reviews", wallState.reviews);
  setStore("sudhish-people", wallState.people);
}

function renderStatus(message) {
  const status = document.getElementById("syncStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-active", Boolean(message));
  if (message) {
    window.clearTimeout(renderStatus.timer);
    renderStatus.timer = window.setTimeout(() => {
      status.textContent = "";
      status.classList.remove("is-active");
    }, 4200);
  }
}

function setFormSaving(form, isSaving) {
  form.classList.toggle("is-saving", isSaving);
  const button = form.querySelector("button[type='submit']");
  if (button) button.disabled = isSaving;
}

function initTheme() {
  const saved = localStorage.getItem("sudhish-theme");
  if (saved === "light") body.classList.add("light");
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("light");
    localStorage.setItem("sudhish-theme", body.classList.contains("light") ? "light" : "dark");
  });
}

function initModeUnlock() {
  if (!logoUnlock || !modePill) return;
  let clicks = 0;
  let timer;

  logoUnlock.addEventListener("click", () => {
    clicks += 1;
    clearTimeout(timer);

    if (clicks < 4) {
      modePill.textContent = `${clicks}/4`;
      timer = setTimeout(() => {
        clicks = 0;
        modePill.textContent = body.classList.contains("me-mode") ? "Me" : "Public";
      }, 1600);
      return;
    }

    clicks = 0;
    body.classList.toggle("me-mode");
    modePill.textContent = body.classList.contains("me-mode") ? "Me" : "Public";
    if (body.classList.contains("me-mode")) {
      document.querySelectorAll(".editor-only").forEach((item) => item.classList.add("is-visible"));
    }
  });
}

function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      const label = button.querySelector("span");
      const original = label ? label.textContent : button.textContent;

      try {
        await navigator.clipboard.writeText(value);
        if (label) label.textContent = "Copied";
        else button.textContent = "Copied";
      } catch {
        if (label) label.textContent = value;
        else button.textContent = value;
      }

      setTimeout(() => {
        if (label) label.textContent = original;
        else button.textContent = original;
      }, 1400);
    });
  });
}

function initCursor() {
  if (!dot || !ring || window.matchMedia("(pointer: coarse)").matches) return;
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let ringX = x;
  let ringY = y;

  window.addEventListener("mousemove", (event) => {
    x = event.clientX;
    y = event.clientY;
    dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  });

  function animate() {
    ringX += (x - ringX) * 0.16;
    ringY += (y - ringY) * 0.16;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }
  animate();

  document.querySelectorAll("a, button, input, textarea, select, .magnetic").forEach((item) => {
    item.addEventListener("mouseenter", () => body.classList.add("cursor-active"));
    item.addEventListener("mouseleave", () => body.classList.remove("cursor-active"));
  });
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.16 });

  document.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
}

function initMagnetic() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".magnetic").forEach((item) => {
    item.addEventListener("mousemove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.09}px, ${y * 0.14}px)`;
    });
    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
    });
  });
}

function initParallax() {
  const stage = document.querySelector(".hero-stage");
  if (!stage) return;
  window.addEventListener("scroll", () => {
    const offset = window.scrollY * 0.08;
    stage.style.backgroundPosition = `0 ${offset}px, 0 ${offset * 0.7}px, center, center`;
  }, { passive: true });
}

function initTerminal() {
  const output = document.getElementById("terminalOutput");
  const form = document.getElementById("blogForm");
  const input = document.getElementById("blogInput");
  let posts = getStore("sudhish-posts", starterPosts.map((text) => ({ text, date: new Date().toISOString() })));

  function render() {
    output.innerHTML = "";
    posts.slice().reverse().forEach((post) => {
      const line = document.createElement("div");
      line.className = "terminal-line";
      const date = new Date(post.date);
      line.innerHTML = `<time>${date.toLocaleDateString()}</time><span>${escapeHtml(post.text)}</span>`;
      output.appendChild(line);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    posts.push({ text: text.startsWith("write:") ? text : `write: ${text}`, date: new Date().toISOString() });
    setStore("sudhish-posts", posts);
    input.value = "";
    render();
  });

  render();
}

function renderWallDisplay() {
  const display = document.getElementById("wallDisplay");
  if (!display) return;

  const reviews = wallState.reviews
    .slice()
    .sort((a, b) => b.year - a.year)
    .map((review) => {
      const average = Math.round(((Number(review.growth) + Number(review.joy) + Number(review.focus)) / 3) * 10) / 10;
      return {
        type: "Year review",
        title: String(review.year),
        note: review.note,
        meta: `${average}/10 overall`
      };
    });

  const people = wallState.people.map((person) => ({
    type: person.role,
    title: person.name,
    note: person.note,
    meta: "Close person"
  }));

  const cards = [...reviews, ...people].slice(0, 8);
  display.innerHTML = "";

  cards.forEach((card) => {
    const article = document.createElement("article");
    article.className = "display-card magnetic";
    article.innerHTML = `
      <small>${escapeHtml(card.type)}</small>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.note)}</p>
      <div class="display-score"><strong>${escapeHtml(card.meta.split(" ")[0])}</strong><span>${escapeHtml(card.meta.replace(card.meta.split(" ")[0], "").trim())}</span></div>
    `;
    display.appendChild(article);
  });

  initMagnetic();
}

function renderReviewsGrid() {
  const grid = document.getElementById("reviewGrid");
  if (!grid) return;

  grid.innerHTML = "";
  wallState.reviews.slice().sort((a, b) => b.year - a.year).forEach((review) => {
    const card = document.createElement("article");
    card.className = "review-card magnetic";
    card.innerHTML = `
      <small>${escapeHtml(String(review.year))}</small>
      <h3>Year review</h3>
      <div class="score-row">
        <span><strong>${review.growth}</strong>Growth</span>
        <span><strong>${review.joy}</strong>Joy</span>
        <span><strong>${review.focus}</strong>Focus</span>
      </div>
      <p>${escapeHtml(review.note)}</p>
    `;
    grid.appendChild(card);
  });
  initMagnetic();
}

function renderPeopleGrid() {
  const grid = document.getElementById("peopleGrid");
  if (!grid) return;

  grid.innerHTML = "";
  wallState.people.forEach((person) => {
    const card = document.createElement("article");
    card.className = "person-card magnetic";
    card.innerHTML = `
      <small>${escapeHtml(person.role)}</small>
      <h3>${escapeHtml(person.name)}</h3>
      <p>${escapeHtml(person.note)}</p>
    `;
    grid.appendChild(card);
  });
  initMagnetic();
}

function renderAllWallSurfaces() {
  renderReviewsGrid();
  renderPeopleGrid();
  renderWallDisplay();
}

function initReviews() {
  const form = document.getElementById("reviewForm");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const review = {
      year: Number(document.getElementById("reviewYear").value),
      growth: clampScore(document.getElementById("growthScore").value),
      joy: clampScore(document.getElementById("joyScore").value),
      focus: clampScore(document.getElementById("focusScore").value),
      note: document.getElementById("reviewNote").value.trim()
    };

    wallState.reviews.push(review);
    persistWallState();
    renderAllWallSurfaces();
    form.reset();
    setFormSaving(form, true);

    try {
      await saveWallItem("review", review);
      renderStatus("Year review saved to Vercel Postgres.");
    } catch {
      renderStatus("Saved locally. Connect Vercel Postgres or check the admin key to sync online.");
    } finally {
      setFormSaving(form, false);
    }
  });

  renderReviewsGrid();
}

function initPeople() {
  const form = document.getElementById("peopleForm");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const person = {
      name: document.getElementById("personName").value.trim(),
      role: document.getElementById("personRole").value.trim(),
      note: document.getElementById("personNote").value.trim()
    };

    wallState.people.push(person);
    persistWallState();
    renderAllWallSurfaces();
    form.reset();
    setFormSaving(form, true);

    try {
      await saveWallItem("person", person);
      renderStatus("Person saved to Vercel Postgres.");
    } catch {
      renderStatus("Saved locally. Connect Vercel Postgres or check the admin key to sync online.");
    } finally {
      setFormSaving(form, false);
    }
  });

  renderPeopleGrid();
}

function initContact() {
  document.getElementById("contactForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const message = document.getElementById("contactMessage").value.trim();
    const subject = encodeURIComponent(`Website message from ${name}`);
    const bodyText = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:sudhishkonja@gmail.com?subject=${subject}&body=${bodyText}`;
  });
}

function initGlobe() {
  const canvas = document.getElementById("globeCanvas");
  const ctx = canvas.getContext("2d");
  const select = document.getElementById("countrySelect");
  const countryName = document.getElementById("countryName");
  const countryCoords = document.getElementById("countryCoords");
  const globeLabel = document.getElementById("globeLabel");
  let active = countries[select.value];
  let rotation = 0;

  function project(lat, lon, radius, center) {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + rotation) * Math.PI / 180;
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    return { x: center + x, y: center - y, z };
  }

  function draw() {
    const size = canvas.width;
    const center = size / 2;
    const radius = size * 0.36;
    ctx.clearRect(0, 0, size, size);

    const gradient = ctx.createRadialGradient(center * 0.78, center * 0.72, 20, center, center, radius);
    gradient.addColorStop(0, body.classList.contains("light") ? "rgba(0, 109, 144, 0.18)" : "rgba(103, 215, 255, 0.28)");
    gradient.addColorStop(1, "rgba(255,255,255,0.02)");
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = getComputedStyle(body).getPropertyValue("--line-strong");
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();

    for (let lat = -60; lat <= 60; lat += 20) {
      ctx.beginPath();
      for (let lon = -180; lon <= 180; lon += 4) {
        const point = project(lat, lon, radius, center);
        if (point.z < -radius * 0.05) continue;
        if (lon === -180) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.13)";
      ctx.stroke();
    }

    for (let lon = -180; lon <= 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -86; lat <= 86; lat += 3) {
        const point = project(lat, lon, radius, center);
        if (point.z < -radius * 0.05) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(point.x, point.y);
          started = true;
        } else {
          ctx.lineTo(point.x, point.y);
        }
      }
      ctx.strokeStyle = "rgba(255,255,255,0.11)";
      ctx.stroke();
    }

    Object.entries(countries).forEach(([name, coords]) => {
      const point = project(coords.lat, coords.lon, radius, center);
      if (point.z < -radius * 0.04) return;
      const isActive = coords === active;
      ctx.beginPath();
      ctx.arc(point.x, point.y, isActive ? 7 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? getComputedStyle(body).getPropertyValue("--accent") : "rgba(255,255,255,0.45)";
      ctx.fill();
      if (isActive) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 18 + Math.sin(Date.now() / 220) * 4, 0, Math.PI * 2);
        ctx.strokeStyle = getComputedStyle(body).getPropertyValue("--accent");
        ctx.stroke();
        ctx.font = "700 20px Inter";
        ctx.fillText(name, point.x + 16, point.y - 16);
      }
    });

    ctx.restore();
    rotation += 0.16;
    requestAnimationFrame(draw);
  }

  function syncCountry() {
    active = countries[select.value];
    countryName.textContent = select.value;
    globeLabel.textContent = select.value;
    const latLabel = `${Math.abs(active.lat).toFixed(1)} ${active.lat >= 0 ? "N" : "S"}`;
    const lonLabel = `${Math.abs(active.lon).toFixed(1)} ${active.lon >= 0 ? "E" : "W"}`;
    countryCoords.textContent = `${latLabel} / ${lonLabel}`;
  }

  select.addEventListener("change", syncCountry);
  syncCountry();
  draw();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function clampScore(value) {
  return Math.max(0, Math.min(10, Number(value)));
}

initTheme();
initModeUnlock();
initCopyButtons();
initCursor();
initReveal();
initMagnetic();
initParallax();
initTerminal();
initReviews();
initPeople();
initContact();
initGlobe();
renderAllWallSurfaces();
loadWallFromApi();
