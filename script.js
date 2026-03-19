/* ============================================================
   NAVIGATION
============================================================ */

function show(id, navItem) {

  document.querySelectorAll("#screen > div").forEach(view => {
    view.classList.add("hidden");
  });

  const activeView = document.getElementById(id);
  activeView.classList.remove("hidden");
  activeView.classList.add("fade-in");

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.remove("active");
  });

  if (navItem) navItem.classList.add("active");

  if (id === "timeline") renderEvents();
}

/* Startvy */
show("dashboard", document.querySelector(".nav-item"));



/* ============================================================
   AI + ANVÄNDARHÄNDELSER
============================================================ */

let aiEvents = [
  { title: "Jobbbyte", year: 2025, impact: 6 },
  { title: "Löneökning", year: 2026, impact: 3 },
  { title: "Köpa lägenhet", year: 2027, impact: 12 },
  { title: "Barn planerat", year: 2028, impact: 9 }
];

let userEvents = [];

const eventList = document.getElementById("eventList");
const aiImpact = document.getElementById("aiImpact");
const eventInput = document.getElementById("eventInput");
const addEventBtn = document.getElementById("addEventBtn");

addEventBtn.addEventListener("click", () => {
  const text = eventInput.value.trim();
  if (text.length === 0) return;

  const yearMatch = text.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? yearMatch[0] : "—";
  const cleanTitle = yearMatch ? text.replace(yearMatch[0], "").trim() : text;

  userEvents.push({
    title: cleanTitle,
    year: year,
    impact: 4
  });

  eventInput.value = "";
  renderEvents();
});


/* ============================================================
   RENDER EVENTS
============================================================ */

function renderEvents() {
  eventList.innerHTML = "";

  aiEvents.forEach((e, index) => {
    const tag = document.createElement("div");
    tag.className = "scenario-tag fade-in";

    const text = document.createElement("span");
    text.textContent = `${e.title} (${e.year})`;

    const del = document.createElement("span");
    del.className = "delete-btn";
    del.textContent = "🗑️";

    del.addEventListener("click", () => {
      aiEvents.splice(index, 1);
      renderEvents();
      updateChart();
    });

    tag.appendChild(text);
    tag.appendChild(del);

    eventList.appendChild(tag);
  });

  userEvents.forEach((e, index) => {
    const tag = document.createElement("div");
    tag.className = "scenario-tag user-event fade-in";

    const text = document.createElement("span");
    text.textContent = `${e.title} (${e.year})`;

    const del = document.createElement("span");
    del.className = "delete-btn";
    del.textContent = "🗑️";

    del.addEventListener("click", () => {
      userEvents.splice(index, 1);
      renderEvents();
      updateChart();
    });

    tag.appendChild(text);
    tag.appendChild(del);

    eventList.appendChild(tag);
  });

  updateAIImpact();
  updateChart();
}


/* ============================================================
   AI IMPACT
============================================================ */

function updateAIImpact() {
  const all = [...aiEvents, ...userEvents];
  const totalImpact = all.reduce((sum, e) => sum + e.impact, 0);

  aiImpact.innerHTML = `
    Total påverkan: <strong>+${totalImpact}%</strong><br>
    Händelser: ${all.length} st
  `;
}


/* ============================================================
   AI-RISK KURVA
============================================================ */

function generateRiskCurve() {
  const base = 40;
  const impact = userEvents.reduce((s, e) => s + e.impact, 0)
              + aiEvents.reduce((s, e) => s + e.impact, 0);

  const curve = [];

  for (let i = 0; i < 12; i++) {
    const noise = (Math.random() - 0.5) * 4;
    const trend = impact * (i / 12);
    curve.push(base + trend + noise);
  }

  return curve;
}


/* ============================================================
   INTERAKTIV GRAF
============================================================ */

const canvas = document.getElementById("miniChart");
const ctx = canvas.getContext("2d");
const tooltip = document.getElementById("chartTooltip");

if (!canvas.width) canvas.width = 350;

let lastCurve = [];

function updateChart() {
  const curve = generateRiskCurve();
  lastCurve = curve;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, "rgba(180,120,255,1)");
  gradient.addColorStop(1, "rgba(255,120,180,1)");

  ctx.lineWidth = 3;
  ctx.strokeStyle = gradient;
  ctx.shadowColor = "rgba(200,140,255,0.9)";
  ctx.shadowBlur = 18;

  let progress = 0;
  const totalFrames = 40;

  function animate() {
    progress++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();

    curve.forEach((value, i) => {
      const x = (i / (curve.length - 1)) * canvas.width;
      const y = canvas.height - value * 2;

      const animatedX = x * (progress / totalFrames);

      if (i === 0) ctx.moveTo(animatedX, y);
      else ctx.lineTo(animatedX, y);
    });

    ctx.stroke();

    if (progress < totalFrames) {
      requestAnimationFrame(animate);
    }
  }

  animate();
}


/* ============================================================
   TOOLTIP
============================================================ */

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;

  const index = Math.floor((x / canvas.width) * lastCurve.length);
  const value = lastCurve[index];

  if (!value) {
    tooltip.classList.remove("visible");
    return;
  }

  tooltip.textContent = `Månad ${index + 1}: ${value.toFixed(1)}% risk`;
  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${canvas.height - value * 2}px`;

  tooltip.classList.add("visible");
});

canvas.addEventListener("mouseleave", () => {
  tooltip.classList.remove("visible");
});


/* ============================================================
   CENTERED POPUP FOR GRAPH INFO
============================================================ */

const infoBtn = document.getElementById("infoBtn");
const infoModal = document.getElementById("infoModal");
const closeModal = document.getElementById("closeModal");

infoBtn.addEventListener("click", () => {
  infoModal.classList.remove("hidden");
});

closeModal.addEventListener("click", () => {
  infoModal.classList.add("hidden");
});

infoModal.addEventListener("click", (e) => {
  if (e.target === infoModal) {
    infoModal.classList.add("hidden");
  }
});


/* ============================================================
   CENTERED POPUP FOR RISK VALUE
============================================================ */

const riskExplainBtn = document.getElementById("riskInfoBtn");
const riskExplainModal = document.getElementById("riskExplainModal");
const closeRiskExplain = document.getElementById("closeRiskExplain");

riskExplainBtn.addEventListener("click", () => {
  riskExplainModal.classList.remove("hidden");
});

closeRiskExplain.addEventListener("click", () => {
  riskExplainModal.classList.add("hidden");
});

riskExplainModal.addEventListener("click", (e) => {
  if (e.target === riskExplainModal) {
    riskExplainModal.classList.add("hidden");
  }
});


/* ============================================================
   RISK COLOR CODING
============================================================ */

function updateRiskColor() {
  const value = parseInt(document.getElementById("riskValue").textContent);
  const el = document.getElementById("riskValue");

  el.classList.remove("risk-low", "risk-mid", "risk-high");

  if (value < 30) el.classList.add("risk-low");
  else if (value < 60) el.classList.add("risk-mid");
  else el.classList.add("risk-high");
}

updateRiskColor();


/* ============================================================
   INIT
============================================================ */

window.onload = updateChart;
