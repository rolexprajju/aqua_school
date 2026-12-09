/* AquaSchool demo application
   Demo credentials only; localStorage is not secure authentication.
   Sensor readings and AI insights below are illustrative sample data. */

const $ = (id) => document.getElementById(id);
const STORAGE = {
  reports: "aquaschool_v3_reports",
  rain: "aquaschool_v3_rain",
  session: "aquaschool_v3_session"
};

const tanks = [
  { name: "Main Building Tank", capacity: 8000, level: 72, location: "Main block" },
  { name: "Science Block Tank", capacity: 4000, level: 58, location: "Science block" },
  { name: "Garden Tank", capacity: 3000, level: 24, location: "Garden area" }
];

const usageData = [980, 1120, 1050, 1340, 1190, 1510, 1450];
const usageDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const leaderboard = [
  { name: "Aarav", points: 95 },
  { name: "Ananya", points: 82 },
  { name: "Diya", points: 76 },
  { name: "Kabir", points: 64 },
  { name: "Meera", points: 58 }
];

let reports = loadJSON(STORAGE.reports, []);
let rainCollected = Number(localStorage.getItem(STORAGE.rain) || 2400);
let selectedPhoto = "";
let lastAnalysis = null;
let currentRole = null;

function loadJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveReports() {
  try {
    localStorage.setItem(STORAGE.reports, JSON.stringify(reports));
    return true;
  } catch (error) {
    alert("Browser storage is full. Please use a smaller photo or remove older reports.");
    return false;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

/* ---------------- Login ---------------- */
$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const role = $("loginRole").value;
  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  const valid = (role === "admin" && username === "admin" && password === "admin123") ||
                (role === "teacher" && username === "teacher" && password === "teacher123");

  if (!valid) {
    $("loginMessage").textContent = "Incorrect demo username or password.";
    return;
  }

  currentRole = role;
  sessionStorage.setItem(STORAGE.session, role);
  showApp();
});

function showApp() {
  $("loginScreen").classList.add("hidden");
  $("app").classList.remove("hidden");
  $("roleLabel").textContent = `Signed in as ${currentRole === "admin" ? "Admin" : "Teacher"} • Demo account`;
  $("reporter").value = currentRole === "teacher" ? "Teacher" : "";
  renderAll();
  startClock();
}

function logout() {
  currentRole = null;
  sessionStorage.removeItem(STORAGE.session);
  $("app").classList.add("hidden");
  $("loginScreen").classList.remove("hidden");
  $("loginForm").reset();
}
$("logoutButton").addEventListener("click", logout);

const savedSession = sessionStorage.getItem(STORAGE.session);
if (savedSession === "admin" || savedSession === "teacher") {
  currentRole = savedSession;
  showApp();
}

/* ---------------- Live clock ---------------- */
function startClock() {
  function tick() {
    const now = new Date();
    $("liveClock").textContent = now.toLocaleTimeString("en-IN", {
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    });
    $("liveDate").textContent = now.toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
  }
  tick();
  if (window.clockTimer) clearInterval(window.clockTimer);
  window.clockTimer = setInterval(tick, 1000);
}

/* ---------------- Language selection ---------------- */
const translations = {
  en: { overview:"Overview", tanks:"Water tanks", usage:"Water usage", quality:"Water quality", reports:"Leak reports", leaderboard:"Leaderboard", rainwater:"Rainwater harvesting", schoolDashboard:"SCHOOL DASHBOARD", welcome:"Good day, welcome back", downloadPdf:"Download PDF", totalCapacity:"Total tank capacity", waterAvailable:"Water available", todayUsage:"Today's usage", openReports:"Open reports", tankMonitoring:"Multiple tank monitoring", usageTrends:"Water usage trends", smartAlerts:"Automatic alerts", waterQuality:"Water quality monitoring", aiAnalysis:"AI water wastage analysis", leakageReporting:"Leakage photo reporting" },
  kn: { overview:"ಅವಲೋಕನ", tanks:"ನೀರಿನ ಟ್ಯಾಂಕ್‌ಗಳು", usage:"ನೀರಿನ ಬಳಕೆ", quality:"ನೀರಿನ ಗುಣಮಟ್ಟ", reports:"ಸೋರಿಕೆ ವರದಿಗಳು", leaderboard:"ವಿದ್ಯಾರ್ಥಿಗಳ ಪಟ್ಟಿ", rainwater:"ಮಳೆನೀರು ಸಂಗ್ರಹಣೆ", schoolDashboard:"ಶಾಲೆಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", welcome:"ನಮಸ್ಕಾರ, ಮತ್ತೆ ಸ್ವಾಗತ", downloadPdf:"PDF ಡೌನ್‌ಲೋಡ್", totalCapacity:"ಒಟ್ಟು ಟ್ಯಾಂಕ್ ಸಾಮರ್ಥ್ಯ", waterAvailable:"ಲಭ್ಯವಿರುವ ನೀರು", todayUsage:"ಇಂದಿನ ಬಳಕೆ", openReports:"ತೆರೆದ ವರದಿಗಳು", tankMonitoring:"ಬಹು ಟ್ಯಾಂಕ್ ಮೇಲ್ವಿಚಾರಣೆ", usageTrends:"ನೀರಿನ ಬಳಕೆಯ ಪ್ರವೃತ್ತಿ", smartAlerts:"ಸ್ವಯಂಚಾಲಿತ ಎಚ್ಚರಿಕೆಗಳು", waterQuality:"ನೀರಿನ ಗುಣಮಟ್ಟ ಮೇಲ್ವಿಚಾರಣೆ", aiAnalysis:"AI ನೀರಿನ ವ್ಯರ್ಥ ವಿಶ್ಲೇಷಣೆ", leakageReporting:"ಸೋರಿಕೆ ಫೋಟೋ ವರದಿ" },
  hi: { overview:"अवलोकन", tanks:"पानी की टंकियाँ", usage:"पानी का उपयोग", quality:"पानी की गुणवत्ता", reports:"रिसाव रिपोर्ट", leaderboard:"विद्यार्थी सूची", rainwater:"वर्षा जल संचयन", schoolDashboard:"स्कूल डैशबोर्ड", welcome:"नमस्ते, आपका स्वागत है", downloadPdf:"PDF डाउनलोड", totalCapacity:"कुल टैंक क्षमता", waterAvailable:"उपलब्ध पानी", todayUsage:"आज का उपयोग", openReports:"खुली रिपोर्ट", tankMonitoring:"कई टैंकों की निगरानी", usageTrends:"पानी के उपयोग का रुझान", smartAlerts:"स्वचालित अलर्ट", waterQuality:"पानी की गुणवत्ता निगरानी", aiAnalysis:"AI पानी की बर्बादी का विश्लेषण", leakageReporting:"रिसाव फोटो रिपोर्ट" },
  ta: { overview:"கண்ணோட்டம்", tanks:"நீர் தொட்டிகள்", usage:"நீர் பயன்பாடு", quality:"நீர் தரம்", reports:"கசிவு அறிக்கைகள்", leaderboard:"மாணவர் பட்டியல்", rainwater:"மழைநீர் சேகரிப்பு", schoolDashboard:"பள்ளி டாஷ்போர்டு", welcome:"வணக்கம், மீண்டும் வரவேற்கிறோம்", downloadPdf:"PDF பதிவிறக்கம்", totalCapacity:"மொத்த தொட்டி கொள்ளளவு", waterAvailable:"கிடைக்கும் நீர்", todayUsage:"இன்றைய பயன்பாடு", openReports:"திறந்த அறிக்கைகள்", tankMonitoring:"பல தொட்டி கண்காணிப்பு", usageTrends:"நீர் பயன்பாட்டு போக்கு", smartAlerts:"தானியங்கி எச்சரிக்கைகள்", waterQuality:"நீர் தர கண்காணிப்பு", aiAnalysis:"AI நீர் வீணாக்க பகுப்பாய்வு", leakageReporting:"கசிவு புகைப்பட அறிக்கை" },
  te: { overview:"అవలోకనం", tanks:"నీటి ట్యాంకులు", usage:"నీటి వినియోగం", quality:"నీటి నాణ్యత", reports:"లీకేజీ నివేదికలు", leaderboard:"విద్యార్థుల జాబితా", rainwater:"వర్షపు నీటి సంరక్షణ", schoolDashboard:"పాఠశాల డ్యాష్‌బోర్డ్", welcome:"నమస్కారం, తిరిగి స్వాగతం", downloadPdf:"PDF డౌన్‌లోడ్", totalCapacity:"మొత్తం ట్యాంక్ సామర్థ్యం", waterAvailable:"అందుబాటులో ఉన్న నీరు", todayUsage:"నేటి వినియోగం", openReports:"పెండింగ్ నివేదికలు", tankMonitoring:"బహుళ ట్యాంకుల పర్యవేక్షణ", usageTrends:"నీటి వినియోగ ధోరణి", smartAlerts:"ఆటోమేటిక్ అలర్ట్‌లు", waterQuality:"నీటి నాణ్యత పర్యవేక్షణ", aiAnalysis:"AI నీటి వృథా విశ్లేషణ", leakageReporting:"లీకేజీ ఫోటో నివేదిక" },
  ml: { overview:"അവലോകനം", tanks:"ജല ടാങ്കുകൾ", usage:"ജല ഉപയോഗം", quality:"ജല ഗുണനിലവാരം", reports:"ചോർച്ച റിപ്പോർട്ടുകൾ", leaderboard:"വിദ്യാർത്ഥികളുടെ പട്ടിക", rainwater:"മഴവെള്ള സംഭരണം", schoolDashboard:"സ്കൂൾ ഡാഷ്ബോർഡ്", welcome:"നമസ്കാരം, വീണ്ടും സ്വാഗതം", downloadPdf:"PDF ഡൗൺലോഡ്", totalCapacity:"ആകെ ടാങ്ക് ശേഷി", waterAvailable:"ലഭ്യമായ വെള്ളം", todayUsage:"ഇന്നത്തെ ഉപയോഗം", openReports:"തുറന്ന റിപ്പോർട്ടുകൾ", tankMonitoring:"ഒന്നിലധികം ടാങ്കുകളുടെ നിരീക്ഷണം", usageTrends:"ജല ഉപയോഗ പ്രവണത", smartAlerts:"ഓട്ടോമാറ്റിക് അലേർട്ടുകൾ", waterQuality:"ജല ഗുണനിലവാര നിരീക്ഷണം", aiAnalysis:"AI ജല പാഴാക്കൽ വിശകലനം", leakageReporting:"ചോർച്ച ഫോട്ടോ റിപ്പോർട്ട്" }
};

$("languageSelect").addEventListener("change", () => {
  const lang = translations[$("languageSelect").value] || translations.en;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (lang[key]) el.textContent = lang[key];
  });
});

/* ---------------- Dashboard and tanks ---------------- */
function renderTanks() {
  $("tankGrid").innerHTML = tanks.map(tank => {
    const litres = Math.round(tank.capacity * tank.level / 100);
    const low = tank.level < 30;
    return `<article class="tank-card">
      <div class="tank-head"><strong>◫ ${escapeHTML(tank.name)}</strong><span>${escapeHTML(tank.location)}</span></div>
      <div class="tank-reading"><strong>${tank.level}%</strong><small>• ${litres.toLocaleString()} / ${tank.capacity.toLocaleString()} L</small></div>
      <div class="tank-track"><span style="width:${tank.level}%;${low ? "background:linear-gradient(90deg,#e9a13d,#e66d56)" : ""}"></span></div>
      <div class="tank-foot"><span>${low ? '<span class="tank-alert">Low level – check tank</span>' : "Level looks normal"}</span><span>${tank.level}% full</span></div>
    </article>`;
  }).join("");

  const capacity = tanks.reduce((sum, t) => sum + t.capacity, 0);
  const available = tanks.reduce((sum, t) => sum + t.capacity * t.level / 100, 0);
  const percent = Math.round(available / capacity * 100);
  $("totalCapacity").textContent = capacity.toLocaleString() + " L";
  $("waterAvailable").textContent = Math.round(available).toLocaleString() + " L";
  $("waterAvailableNote").textContent = `${percent}% of total capacity`;
}

function renderAlerts() {
  const alerts = [];
  tanks.filter(t => t.level < 30).forEach(t => alerts.push({
    title: `Low water level: ${t.name}`,
    detail: `Tank level is ${t.level}%. Please ask staff to inspect and plan refilling.`
  }));
  reports.filter(r => r.status !== "Repaired" && r.priority === "High").forEach(r => alerts.push({
    title: `High-priority leakage report`,
    detail: `${r.location}: ${r.description.slice(0, 90)}`
  }));
  $("alertCount").textContent = alerts.length;
  $("alertsList").innerHTML = alerts.length ? alerts.map(a =>
    `<div class="alert-item"><span class="alert-symbol">!</span><div><strong>${escapeHTML(a.title)}</strong><small>${escapeHTML(a.detail)}</small></div></div>`
  ).join("") : `<div class="no-alert">✓ No automatic alerts right now. Continue monitoring the tanks.</div>`;
}

function renderStats() {
  const open = reports.filter(r => r.status !== "Repaired").length;
  $("openReports").textContent = open;
  $("todayUsage").textContent = "1,240 L";
}

/* ---------------- Graph ---------------- */
function drawUsageChart() {
  const canvas = $("usageChart");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(280, rect.width);
  const height = 220;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const pad = { left: 35, right: 12, top: 15, bottom: 30 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;
  const max = 1800;

  ctx.font = "10px DM Sans, Arial";
  ctx.strokeStyle = "#eaf0f4";
  ctx.fillStyle = "#8a9ba7";
  ctx.lineWidth = 1;

  [0, 500, 1000, 1500].forEach(value => {
    const y = pad.top + chartH - (value / max) * chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
    ctx.fillText(value.toString(), 2, y + 3);
  });

  const points = usageData.map((value, i) => ({
    x: pad.left + (chartW / (usageData.length - 1)) * i,
    y: pad.top + chartH - (value / max) * chartH
  }));

  const gradient = ctx.createLinearGradient(0, pad.top, 0, height);
  gradient.addColorStop(0, "rgba(14,159,190,.22)");
  gradient.addColorStop(1, "rgba(14,159,190,0)");

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, pad.top + chartH);
  ctx.lineTo(points[0].x, pad.top + chartH);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.strokeStyle = "#0e9fbe";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();

  points.forEach((p, i) => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.strokeStyle = "#0e9fbe"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#8497a4"; ctx.textAlign = "center";
    ctx.fillText(usageDays[i], p.x, height - 8);
  });
}

/* ---------------- Rule-based AI demo ---------------- */
function analyseDescription(description, location) {
  const text = description.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ");
  const negative = /\b(no|not|never|isn't|isnt|without|stopped|fixed|repaired|ಮತ್ತು ಇಲ್ಲ|ಇಲ್ಲ|नहीं|बंद|சரியில்லை|లేదు|അല്ല)\b/.test(text);

  const leakTerms = ["leak", "leaking", "leakage", "drip", "dripping", "overflow", "flood", "burst", "broken pipe", "water running", "water flowing", "tap is open", "puddle", "ಸೋರಿಕೆ", "ಸೋರಿಕೆಯಾಗ", "टपक", "रिसाव", "கசிவு", "ஒழுக", "లీక్", "కారుతోంది", "ചോർച്ച", "ഒലിക്കുന്നു"];
  const severeTerms = ["flood", "flooding", "burst", "overflow", "continuous", "continuously", "heavy flow", "large leak", "pipe broken", "tank overflowing"];
  const matchedLeak = leakTerms.some(term => text.includes(term));
  const severe = severeTerms.some(term => text.includes(term));

  let detection;
  if (negative) detection = "Needs manual review: the description may say the leak is absent, stopped or repaired.";
  else if (matchedLeak) detection = "Possible leakage indicated by the written description.";
  else detection = "No recognised leakage wording found. A person should still inspect the report.";

  let priority = "Low";
  let reason = "No urgent wording was found in the description.";
  if (!negative && severe) {
    priority = "High";
    reason = "The description includes wording that may indicate heavy, continuous or overflowing water.";
  } else if (!negative && matchedLeak) {
    priority = "Medium";
    reason = "The description mentions a possible leak or dripping that needs checking.";
  }
  if (location === "Drinking water area" && priority === "Low") {
    priority = "Medium";
    reason = "Drinking-water areas should be checked promptly.";
  }

  return { detection, priority, reason, advice: "This is only a text-based suggestion. A staff member must verify the photo and inspect the location." };
}

function showReportAnalysis(result) {
  $("aiReportResult").classList.remove("hidden");
  $("aiReportResult").innerHTML =
    `<strong>✦ AI leakage review (demo)</strong><br>
     <b>Detection:</b> ${escapeHTML(result.detection)}<br>
     <b>Suggested priority:</b> <span class="priority ${result.priority.toLowerCase()}">${result.priority}</span> — ${escapeHTML(result.reason)}<br>
     <b>Next step:</b> ${escapeHTML(result.advice)}`;
}

// Clear old AI advice whenever the student edits the description or location.
$("description").addEventListener("input", () => { lastAnalysis = null; });
$("leakLocation").addEventListener("change", () => { lastAnalysis = null; });

function runReportAnalysis() {
  const description = $("description").value.trim();
  const location = $("leakLocation").value;
  if (!description || !location) {
    $("reportMessage").textContent = "Enter a description and choose a location before analysis.";
    return null;
  }
  lastAnalysis = analyseDescription(description, location);
  showReportAnalysis(lastAnalysis);
  $("reportMessage").textContent = "";
  return lastAnalysis;
}
$("analyseReport").addEventListener("click", runReportAnalysis);

function runWaterAnalysis() {
  const average = Math.round(usageData.reduce((a, b) => a + b, 0) / usageData.length);
  const lowTanks = tanks.filter(t => t.level < 30);
  const highDays = usageData.filter(v => v > 1300).length;
  let insight = `The sample average is ${average.toLocaleString()} litres per day. `;
  if (lowTanks.length) insight += `${lowTanks.map(t => t.name).join(", ")} has a low sample level. Check the tank and compare recent refill records. `;
  if (highDays >= 2) insight += `Usage is above 1,300 L on ${highDays} sample day(s). Review possible wastage during those periods. `;
  if (!lowTanks.length && highDays < 2) insight += "The sample data does not show a strong warning, but continue checking meter readings and reports. ";
  insight += "These are rule-based observations from illustrative values, not verified AI predictions.";
  $("aiInsight").textContent = insight;
}
$("runAnalysis").addEventListener("click", runWaterAnalysis);

/* ---------------- Photo upload and leakage reports ---------------- */
$("reportDate").value = new Date().toISOString().slice(0, 10);
$("reportTime").value = new Date().toTimeString().slice(0, 5);

$("leakPhoto").addEventListener("change", event => {
  const file = event.target.files[0];
  selectedPhoto = "";
  $("photoPreview").replaceChildren();
  if (!file) {
    $("photoPreview").textContent = "Photo preview will appear here.";
    return;
  }
  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    event.target.value = "";
    return;
  }
  if (file.size > 1.5 * 1024 * 1024) {
    alert("Choose an image smaller than 1.5 MB.");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    selectedPhoto = e.target.result;
    const img = document.createElement("img");
    img.src = selectedPhoto;
    img.alt = "Selected leakage photo";
    $("photoPreview").replaceChildren(img);
  };
  reader.onerror = () => alert("Could not read this image.");
  reader.readAsDataURL(file);
});

$("reportForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!selectedPhoto) {
    alert("Please upload a leakage photo.");
    return;
  }
  const analysis = lastAnalysis || runReportAnalysis();
  if (!analysis) return;

  const report = {
    id: Date.now(),
    photo: selectedPhoto,
    reporter: $("reporter").value.trim(),
    location: $("leakLocation").value,
    date: $("reportDate").value,
    time: $("reportTime").value,
    description: $("description").value.trim(),
    detection: analysis.detection,
    priority: analysis.priority,
    reason: analysis.reason,
    status: "Pending"
  };

  reports.unshift(report);
  if (!saveReports()) {
    reports.shift();
    return;
  }

  $("reportMessage").textContent = "Report saved in this browser. It has not been sent to staff on other devices.";
  $("reportForm").reset();
  selectedPhoto = "";
  lastAnalysis = null;
  $("photoPreview").textContent = "Photo preview will appear here.";
  $("aiReportResult").classList.add("hidden");
  $("reportDate").value = new Date().toISOString().slice(0, 10);
  $("reportTime").value = new Date().toTimeString().slice(0, 5);
  renderReports();
  renderAlerts();
  renderStats();
});

function renderReports() {
  const tbody = $("reportsTable");
  if (!reports.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No reports yet.</td></tr>';
    return;
  }
  tbody.innerHTML = reports.map(report => {
    const statusControl = currentRole === "admin"
      ? `<select class="status-select" data-report-id="${report.id}" aria-label="Update report status">
          ${["Pending", "In Progress", "Repaired"].map(s => `<option ${report.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>`
      : `<span>${escapeHTML(report.status)}</span>`;
    return `<tr>
      <td><img class="report-thumb" src="${report.photo}" alt="Leak report photo"></td>
      <td><strong>${escapeHTML(report.reporter)}</strong><br><small>${escapeHTML(report.location)}</small></td>
      <td>${escapeHTML(report.date)}<br>${escapeHTML(report.time)}</td>
      <td><span class="priority ${report.priority.toLowerCase()}">${escapeHTML(report.priority)}</span><br><small>${escapeHTML(report.detection)}</small></td>
      <td>${statusControl}</td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll("select[data-report-id]").forEach(select => {
    select.addEventListener("change", () => {
      const report = reports.find(r => String(r.id) === select.dataset.reportId);
      if (!report || currentRole !== "admin") return;
      const old = report.status;
      report.status = select.value;
      if (!saveReports()) {
        report.status = old;
        select.value = old;
        return;
      }
      renderStats();
      renderAlerts();
    });
  });
}

/* ---------------- Student leaderboard ---------------- */
function renderLeaderboard() {
  const max = Math.max(...leaderboard.map(s => s.points));
  $("leaderboardList").innerHTML = leaderboard.map((student, index) =>
    `<div class="leader-row"><span class="rank">${index + 1}</span><span class="leader-name">${escapeHTML(student.name)}</span><span class="leader-bar"><span style="width:${student.points / max * 100}%"></span></span><span class="leader-points">${student.points} pts</span></div>`
  ).join("");
}

/* ---------------- Rainwater tracker ---------------- */
function renderRain() {
  $("rainTotal").textContent = rainCollected.toLocaleString() + " L";
  const percent = Math.min(100, rainCollected / 10000 * 100);
  $("rainProgress").style.width = percent + "%";
  $("rainGoalText").textContent = `${Math.round(percent)}% of the 10,000 L demo goal`;
}
$("addRain").addEventListener("click", () => {
  const amount = Number($("rainInput").value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    alert("Enter a valid amount between 1 and 100,000 litres.");
    return;
  }
  rainCollected += amount;
  localStorage.setItem(STORAGE.rain, String(rainCollected));
  $("rainInput").value = "";
  renderRain();
});

/* ---------------- PDF export ---------------- */
$("exportPdf").addEventListener("click", () => {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert("PDF library did not load. Check your internet connection and try again.");
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text("AquaSchool - Water Monitoring Report", 14, y);
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, y);
  y += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Tank summary", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  tanks.forEach(t => {
    doc.text(`${t.name}: ${t.level}% (${Math.round(t.capacity * t.level / 100)} L of ${t.capacity} L)`, 16, y);
    y += 6;
  });
  y += 4;
  doc.setFont("helvetica", "bold");
  doc.text("Leakage reports", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  if (!reports.length) {
    doc.text("No leakage reports submitted.", 16, y);
    y += 6;
  } else {
    reports.forEach((r, index) => {
      const lines = doc.splitTextToSize(
        `${index + 1}. ${r.reporter} | ${r.location} | ${r.date} ${r.time} | Priority: ${r.priority} | Status: ${r.status}\n${r.description}`,
        180
      );
      if (y + lines.length * 5 > 280) {
        doc.addPage();
        y = 18;
      }
      doc.text(lines, 16, y);
      y += lines.length * 5 + 4;
    });
  }
  y += 3;
  if (y > 270) { doc.addPage(); y = 18; }
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.text("Note: Tank, usage and quality readings are illustrative demo data unless measured and entered by the school.", 14, y);
  doc.save("AquaSchool-Report.pdf");
});

/* ---------------- Render everything ---------------- */
function renderAll() {
  renderTanks();
  renderAlerts();
  renderStats();
  renderReports();
  renderLeaderboard();
  renderRain();
  drawUsageChart();
  runWaterAnalysis();
}
window.addEventListener("resize", () => {
  if (!$("app").classList.contains("hidden")) drawUsageChart();
});
