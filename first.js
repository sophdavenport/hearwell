// ==========================================
// HEARWELL — MAIN JAVASCRIPT
// Free version — no Premium or RevenueCat
// ==========================================

// Your existing Supabase credentials
const SUPABASE_URL = "https://snuktfammdnferqkjlcb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_86VQ64PGjQQwOBFuqk8F7Q_-JuzxVCF";

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// CONDITIONS
// ==========================================

const autoimmuneConditions = [
"Rheumatoid arthritis", "Lupus", "Multiple sclerosis",
"Hashimoto's disease", "Graves' disease", "Psoriasis",
"Psoriatic arthritis", "Crohn's disease", "Ulcerative colitis",
"Type 1 diabetes", "Ankylosing spondylitis",
"Other autoimmune condition"
];

const chronicConditions = [
"Fibromyalgia", "POTS", "Dysautonomia",
"Chronic fatigue syndrome", "Endometriosis", "PCOS",
"Migraine", "Chronic pain", "Asthma",
"Ehlers-Danlos syndrome", "Arthritis",
"Other chronic condition"
];

const conditionInformation = {
"Rheumatoid arthritis": "Rheumatoid arthritis is an autoimmune condition that can cause inflammation in the joints. It may involve joint pain, stiffness, and swelling.",
"Lupus": "Lupus is a chronic autoimmune disease that can affect different parts of the body, including the joints, skin, kidneys, and other organs.",
"Multiple sclerosis": "Multiple sclerosis is a condition involving the central nervous system. It can affect communication between the brain and the rest of the body.",
"Hashimoto's disease": "Hashimoto's disease is an autoimmune condition affecting the thyroid. It can lead to an underactive thyroid.",
"Graves' disease": "Graves' disease is an autoimmune condition that can cause the thyroid to become overactive.",
"Psoriasis": "Psoriasis is a chronic inflammatory condition that commonly affects the skin.",
"Psoriatic arthritis": "Psoriatic arthritis is an inflammatory arthritis associated with psoriasis.",
"Crohn's disease": "Crohn's disease is a chronic inflammatory bowel disease that can affect different parts of the digestive tract.",
"Ulcerative colitis": "Ulcerative colitis is a chronic inflammatory bowel disease affecting the lining of the large intestine.",
"Type 1 diabetes": "Type 1 diabetes is an autoimmune condition in which the body does not produce enough insulin.",
"Ankylosing spondylitis": "Ankylosing spondylitis is a type of inflammatory arthritis that primarily affects the spine.",
"Fibromyalgia": "Fibromyalgia is a chronic condition commonly associated with widespread pain, fatigue, and sleep difficulties.",
"POTS": "Postural orthostatic tachycardia syndrome (POTS) is a form of autonomic dysfunction that affects how the body regulates heart rate when changing position.",
"Dysautonomia": "Dysautonomia describes disorders affecting the autonomic nervous system, which helps regulate automatic body functions.",
"Chronic fatigue syndrome": "Myalgic encephalomyelitis/chronic fatigue syndrome (ME/CFS) is a complex chronic illness associated with significant fatigue and other symptoms.",
"Endometriosis": "Endometriosis is a chronic condition in which tissue similar to the uterine lining grows outside the uterus.",
"PCOS": "Polycystic ovary syndrome (PCOS) is a hormonal condition that can affect menstrual cycles and other aspects of health.",
"Migraine": "Migraine is a neurological condition that can cause recurring headaches and other symptoms.",
"Chronic pain": "Chronic pain is pain that persists or recurs over an extended period.",
"Asthma": "Asthma is a chronic condition affecting the airways and can cause breathing difficulties.",
"Ehlers-Danlos syndrome": "Ehlers-Danlos syndromes are a group of connective tissue disorders.",
"Arthritis": "Arthritis refers to conditions involving inflammation or damage in joints."
};

// ==========================================
// APP STATE
// ==========================================

let currentUser = null;
let currentProfile = null;
let currentPage = "homePage";

let appointments = [];
let healthEntries = [];
let periodLogs = [];

let calendarMonth = new Date();
let periodMonth = new Date();
let selectedCalendarDate = today();
let selectedPeriodDate = today();

// ==========================================
// HELPERS
// ==========================================

const $ = id => document.getElementById(id);

function showMessage(id, message, type = "") {
const element = $(id);
if (!element) return;
element.textContent = message;
element.className = "form-message " + type;
}

function show(element) {
element?.classList.remove("hidden");
}

function hide(element) {
element?.classList.add("hidden");
}

function escapeHTML(value) {
return String(value ?? "").replace(/[&<>"']/g, character => ({
"&": "&amp;",
"<": "&lt;",
">": "&gt;",
'"': "&quot;",
"'": "&#039;"
})[character]);
}

function today() {
const date = new Date();
const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
return local.toISOString().slice(0, 10);
}

function formatDate(dateString) {
if (!dateString) return "Date not provided";

const [year, month, day] = dateString.split("-").map(Number);
const date = new Date(year, month - 1, day);

return date.toLocaleDateString(undefined, {
month: "long",
day: "numeric",
year: "numeric"
});
}

function formatTime(time) {
if (!time) return "";
const [hour, minute] = time.split(":").map(Number);
const date = new Date();
date.setHours(hour, minute);
return date.toLocaleTimeString([], {
hour: "numeric",
minute: "2-digit"
});
}

function monthKey(dateString) {
return dateString.slice(0, 7);
}

function setButtonLoading(button, loading, originalText) {
if (!button) return;
button.disabled = loading;
button.textContent = loading ? "Please wait..." : originalText;
}

// ==========================================
// AUTHENTICATION TABS
// ==========================================

$("loginTab").addEventListener("click", () => {
show($("loginForm"));
hide($("signupForm"));
$("loginTab").classList.add("active");
$("signupTab").classList.remove("active");
});

$("signupTab").addEventListener("click", () => {
hide($("loginForm"));
show($("signupForm"));
$("signupTab").classList.add("active");
$("loginTab").classList.remove("active");
});

// ==========================================
// CONDITION CHECKBOXES
// ==========================================

function createConditionCheckboxes(containerId, conditions, prefix) {
const container = $(containerId);
if (!container) return;

container.innerHTML = "";

conditions.forEach((condition, index) => {
const label = document.createElement("label");
label.className = "condition-check";

const checkbox = document.createElement("input");
checkbox.type = "checkbox";
checkbox.value = condition;
checkbox.name = prefix;
checkbox.id = `${prefix}_${containerId}_${index}`;

const text = document.createElement("span");
text.textContent = condition;

label.append(checkbox, text);
container.appendChild(label);
});
}

function initializeConditionOptions() {
createConditionCheckboxes("autoimmuneOptions", autoimmuneConditions, "signupCondition");
createConditionCheckboxes("chronicOptions", chronicConditions, "signupCondition");
createConditionCheckboxes("editAutoimmuneOptions", autoimmuneConditions, "editCondition");
createConditionCheckboxes("editChronicOptions", chronicConditions, "editCondition");
}

function getCheckedConditions(prefix) {
return Array.from(
document.querySelectorAll(`input[name="${prefix}"]:checked`)
).map(input => input.value);
}

function getCustomConditions(id) {
return $(id).value
.split(",")
.map(value => value.trim())
.filter(Boolean);
}

function getAllSelectedConditions(prefix, customId) {
return [...new Set([
...getCheckedConditions(prefix),
...getCustomConditions(customId)
])].slice(0, 30);
}

function setConditionCheckboxes(prefix, conditions) {
document.querySelectorAll(`input[name="${prefix}"]`).forEach(input => {
input.checked = conditions.includes(input.value);
});
}

// ==========================================
// SIGN UP
// ==========================================

$("signupForm").addEventListener("submit", async event => {
event.preventDefault();

const email = $("signupEmail").value.trim();
const password = $("signupPassword").value;
const age = Number($("signupAge").value);
const gender = $("signupGender").value;
const genderOther = $("genderOther").value.trim();

if (!Number.isInteger(age) || age < 13 || age > 120) {
showMessage("signupMsg", "You must be at least 13 to create an account here.", "error");
return;
}

if (password.length < 8) {
showMessage("signupMsg", "Please use a password with at least 8 characters.", "error");
return;
}

if (!$("privacyConsent").checked || !$("termsConsent").checked) {
showMessage("signupMsg", "Please read and accept the privacy policy and terms.", "error");
return;
}

const conditions = getAllSelectedConditions("signupCondition", "customConditions");
const button = $("signupSubmit");

setButtonLoading(button, true, "Create my account");

try {
const { data, error } = await db.auth.signUp({
email,
password,
options: {
data: { age, gender, gender_other: genderOther, conditions }
}
});

if (error) throw error;

if (data.session && data.user) {
currentUser = data.user;

await saveProfile({
age,
gender,
gender_other: genderOther,
conditions
});

await loadDashboard();
showMessage("signupMsg", "Your account was created!", "success");
} else {
showMessage(
"signupMsg",
"Account created! Check your email for the confirmation link, then log in.",
"success"
);
}
} catch (error) {
console.error(error);
showMessage("signupMsg", error.message || "Unable to create your account.", "error");
} finally {
setButtonLoading(button, false, "Create my account");
}
});

// ==========================================
// LOG IN
// ==========================================

$("loginForm").addEventListener("submit", async event => {
event.preventDefault();

const email = $("loginEmail").value.trim();
const password = $("loginPassword").value;

showMessage("loginMsg", "Logging in...");

try {
const { data, error } = await db.auth.signInWithPassword({ email, password });
if (error) throw error;

currentUser = data.user;
await loadDashboard();
} catch (error) {
showMessage("loginMsg", error.message || "Login failed.", "error");
}
});

// ==========================================
// PROFILE
// ==========================================

async function loadProfile() {
const { data, error } = await db
.from("profiles")
.select("*")
.eq("id", currentUser.id)
.maybeSingle();

if (error) throw error;

if (data) {
currentProfile = data;
} else {
const metadata = currentUser.user_metadata || {};

currentProfile = {
id: currentUser.id,
age: metadata.age || null,
gender: metadata.gender || "",
gender_other: metadata.gender_other || "",
conditions: metadata.conditions || []
};

await saveProfile(currentProfile);
}

return currentProfile;
}

async function saveProfile(profile) {
const record = {
id: currentUser.id,
age: profile.age,
gender: profile.gender || "",
gender_other: profile.gender_other || "",
conditions: profile.conditions || []
};

const { data, error } = await db
.from("profiles")
.upsert(record, { onConflict: "id" })
.select()
.single();

if (error) throw error;

currentProfile = data;
return data;
}

// ==========================================
// DASHBOARD
// ==========================================

async function loadDashboard() {
if (!currentUser) return;

try {
await loadProfile();

hide($("authView"));
show($("dashboardView"));
show($("logoutBtn"));

$("connectionStatus").textContent = "Signed in";
$("greeting").textContent = `Welcome, ${currentUser.email.split("@")[0]}`;

updateConditionDisplay();
updatePeriodDisplay();
updateProfileSummary();
updateLearningPage();

$("painDate").value = today();
$("symptomDate").value = today();
$("appointmentDate").value = today();
$("periodDate").value = today();

await Promise.all([
loadEntries(),
loadAppointments(),
loadPeriodLogs()
]);

renderCalendar();
renderPeriodCalendar();
navigateTo("homePage");
} catch (error) {
console.error(error);
alert("We could not load your profile. Please check your Supabase tables and permissions.");
}
}

// ==========================================
// CONDITION DISPLAY
// ==========================================

function updateConditionDisplay() {
const container = $("conditionTags");
container.innerHTML = "";

const conditions = currentProfile?.conditions || [];

if (!conditions.length) {
container.innerHTML = '<span class="muted">No conditions selected yet.</span>';
return;
}

conditions.forEach(condition => {
const tag = document.createElement("span");
tag.className = "tag";
tag.textContent = condition;
container.appendChild(tag);
});
}

// ==========================================
// NAVIGATION
// ==========================================

function navigateTo(pageId) {
const target = $(pageId);
if (!target) return;

document.querySelectorAll(".page-section").forEach(section => hide(section));

show(target);
currentPage = pageId;

document.querySelectorAll(".nav-item").forEach(button => {
button.classList.toggle("active", button.dataset.page === pageId);
});

if (pageId === "calendarPage") {
renderCalendar();
renderAppointments();
renderEntries();
}

if (pageId === "periodPage") {
renderPeriodCalendar();
}

window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
button.addEventListener("click", () => navigateTo(button.dataset.page));
});

$("overviewBtn").addEventListener("click", () => navigateTo("painPage"));

// ==========================================
// PAIN TRACKING
// ==========================================

$("painLevel").addEventListener("input", () => {
$("painLabel").textContent = `${$("painLevel").value} / 10`;
});

$("painForm").addEventListener("submit", async event => {
event.preventDefault();
if (!currentUser) return;

try {
const location = $("painLocation").value.trim();
const description = $("painDescription").value.trim();
const trigger = $("painTrigger").value.trim();

const notes = [
location ? `Pain location: ${location}` : "",
trigger ? `Possible trigger/context: ${trigger}` : ""
].filter(Boolean).join("\n");

const { error } = await db.from("entries").insert({
user_id: currentUser.id,
entry_date: $("painDate").value,
pain_level: Number($("painLevel").value),
energy_level: null,
symptoms: description,
medications: "",
notes
});

if (error) throw error;

showMessage("painMsg", "Your pain entry has been saved.", "success");

$("painForm").reset();
$("painDate").value = today();
$("painLabel").textContent = "0 / 10";

await loadEntries();
} catch (error) {
console.error(error);
showMessage("painMsg", error.message || "Could not save your entry.", "error");
}
});

// ==========================================
// SYMPTOM TRACKING
// ==========================================

$("energyLevel").addEventListener("input", () => {
$("energyLabel").textContent = `${$("energyLevel").value} / 10`;
});

$("symptomForm").addEventListener("submit", async event => {
event.preventDefault();
if (!currentUser) return;

try {
const { error } = await db.from("entries").insert({
user_id: currentUser.id,
entry_date: $("symptomDate").value,
pain_level: null,
energy_level: Number($("energyLevel").value),
symptoms: $("symptoms").value.trim(),
medications: $("medications").value.trim(),
notes: $("notes").value.trim()
});

if (error) throw error;

showMessage("symptomMsg", "Your symptom entry has been saved.", "success");

$("symptomForm").reset();
$("symptomDate").value = today();
$("energyLevel").value = 5;
$("energyLabel").textContent = "5 / 10";

await loadEntries();
} catch (error) {
console.error(error);
showMessage("symptomMsg", error.message || "Could not save your entry.", "error");
}
});

// ==========================================
// HEALTH ENTRIES
// ==========================================

async function loadEntries() {
if (!currentUser) return;

$("entriesList").innerHTML = '<p class="muted">Loading your entries...</p>';

try {
const { data, error } = await db
.from("entries")
.select("*")
.eq("user_id", currentUser.id)
.order("entry_date", { ascending: false })
.limit(100);

if (error) throw error;

healthEntries = data || [];
renderEntries();
renderCalendar();
} catch (error) {
console.error(error);
$("entriesList").innerHTML =
'<p class="form-message error">Unable to load entries. Check your database permissions.</p>';
}
}

function renderEntries() {
const container = $("entriesList");
if (!container) return;

if (!healthEntries.length) {
container.innerHTML = '<p class="muted">No entries yet. Your saved check-ins will appear here.</p>';
return;
}

container.innerHTML = "";

healthEntries.forEach(entry => {
const card = document.createElement("article");
card.className = "entry-card";

const isPain = entry.pain_level !== null && entry.pain_level !== undefined;

let details = "";

if (isPain) {
details += `<p><strong>Pain level:</strong> ${escapeHTML(entry.pain_level)}/10</p>`;
} else if (entry.energy_level !== null && entry.energy_level !== undefined) {
details += `<p><strong>Energy level:</strong> ${escapeHTML(entry.energy_level)}/10</p>`;
}

if (entry.symptoms) {
details += `<p><strong>${isPain ? "Description" : "Symptoms"}:</strong> ${escapeHTML(entry.symptoms)}</p>`;
}
if (entry.medications) {
details += `<p><strong>Medication notes:</strong> ${escapeHTML(entry.medications)}</p>`;
}
if (entry.notes) {
details += `<p><strong>Other notes:</strong> ${escapeHTML(entry.notes)}</p>`;
}

card.innerHTML = `
<h3>${isPain ? "Pain entry" : "Symptom entry"}</h3>
<p class="muted">${escapeHTML(formatDate(entry.entry_date))}</p>
${details}
`;

container.appendChild(card);
});
}

$("refreshBtn").addEventListener("click", async () => {
await Promise.all([loadEntries(), loadAppointments(), loadPeriodLogs()]);
renderCalendar();
});

// ==========================================
// APPOINTMENTS
// ==========================================

async function loadAppointments() {
if (!currentUser) return;

try {
const { data, error } = await db
.from("appointments")
.select("*")
.eq("user_id", currentUser.id)
.order("appointment_date", { ascending: true });

if (error) throw error;

appointments = data || [];
renderAppointments();
renderCalendar();
} catch (error) {
console.error("Appointment loading:", error);
$("appointmentsList").innerHTML =
'<p class="form-message error">Unable to load appointments. Make sure you ran the appointment SQL setup.</p>';
}
}

function renderAppointments() {
const container = $("appointmentsList");
if (!container) return;

const upcoming = appointments.filter(item => item.appointment_date >= today());

if (!upcoming.length) {
container.innerHTML = '<p class="muted">No upcoming appointments yet.</p>';
return;
}

container.innerHTML = "";

upcoming.forEach(item => {
const card = document.createElement("article");
card.className = "entry-card appointment-card";

card.innerHTML = `
<div class="panel-heading">
<h3>${escapeHTML(item.doctor_name || "Appointment")}</h3>
<button class="inline-link" type="button" data-edit-appointment="${escapeHTML(item.id)}">Edit</button>
</div>
<p><strong>${escapeHTML(formatDate(item.appointment_date))}</strong>
${item.appointment_time ? " · " + escapeHTML(formatTime(item.appointment_time)) : ""}</p>
${item.location ? `<p><strong>Location:</strong> ${escapeHTML(item.location)}</p>` : ""}
${item.reason ? `<p><strong>Reason:</strong> ${escapeHTML(item.reason)}</p>` : ""}
${item.notes ? `<p><strong>Notes:</strong> ${escapeHTML(item.notes)}</p>` : ""}
<button class="danger small-danger" type="button" data-delete-appointment="${escapeHTML(item.id)}">Delete appointment</button>
`;

container.appendChild(card);
});
}

function openAppointmentForm(item = null) {
$("appointmentForm").reset();
$("appointmentId").value = item?.id || "";
$("appointmentDate").value = item?.appointment_date || selectedCalendarDate || today();
$("appointmentTime").value = item?.appointment_time || "";
$("doctorName").value = item?.doctor_name || "";
$("appointmentLocation").value = item?.location || "";
$("appointmentReason").value = item?.reason || "";
$("appointmentNotes").value = item?.notes || "";
$("appointmentFormTitle").textContent = item ? "Edit appointment" : "Add appointment";
showMessage("appointmentMsg", "");
navigateTo("appointmentPage");
}

$("addAppointmentBtn").addEventListener("click", () => openAppointmentForm());

$("cancelAppointmentBtn").addEventListener("click", () => {
navigateTo("calendarPage");
});

$("appointmentForm").addEventListener("submit", async event => {
event.preventDefault();
if (!currentUser) return;

const id = $("appointmentId").value;

const record = {
user_id: currentUser.id,
appointment_date: $("appointmentDate").value,
appointment_time: $("appointmentTime").value || null,
doctor_name: $("doctorName").value.trim(),
location: $("appointmentLocation").value.trim(),
reason: $("appointmentReason").value.trim(),
notes: $("appointmentNotes").value.trim()
};

try {
const result = id
? await db.from("appointments").update(record).eq("id", id).eq("user_id", currentUser.id)
: await db.from("appointments").insert(record);

if (result.error) throw result.error;

showMessage("appointmentMsg", "Appointment saved.", "success");
await loadAppointments();
navigateTo("calendarPage");
} catch (error) {
console.error(error);
showMessage("appointmentMsg", error.message || "Could not save appointment.", "error");
}
});

$("appointmentsList").addEventListener("click", async event => {
const editButton = event.target.closest("[data-edit-appointment]");
const deleteButton = event.target.closest("[data-delete-appointment]");

if (editButton) {
const item = appointments.find(a => a.id === editButton.dataset.editAppointment);
if (item) openAppointmentForm(item);
}

if (deleteButton) {
const id = deleteButton.dataset.deleteAppointment;
if (!confirm("Delete this appointment?")) return;

try {
const { error } = await db
.from("appointments")
.delete()
.eq("id", id)
.eq("user_id", currentUser.id);

if (error) throw error;
await loadAppointments();
} catch (error) {
alert("Unable to delete appointment: " + error.message);
}
}
});

// ==========================================
// MONTHLY CALENDAR
// ==========================================

function renderCalendar() {
const grid = $("calendarGrid");
if (!grid) return;

const year = calendarMonth.getFullYear();
const month = calendarMonth.getMonth();

$("calendarMonthTitle").textContent =
calendarMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });

grid.innerHTML = "";

const firstDay = new Date(year, month, 1).getDay();
const daysInMonth = new Date(year, month + 1, 0).getDate();

for (let i = 0; i < firstDay; i++) {
const blank = document.createElement("div");
blank.className = "calendar-day empty";
grid.appendChild(blank);
}

for (let day = 1; day <= daysInMonth; day++) {
const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const hasAppointment = appointments.some(a => a.appointment_date === date);
const hasEntry = healthEntries.some(e => e.entry_date === date);
const hasPeriod = periodLogs.some(p => p.period_date === date);

const button = document.createElement("button");
button.type = "button";
button.className = "calendar-day";
if (date === today()) button.classList.add("today");
if (date === selectedCalendarDate) button.classList.add("selected");

button.innerHTML = `
<span>${day}</span>
<span class="calendar-dots">
${hasAppointment ? '<i class="appointment-dot"></i>' : ""}
${hasEntry ? '<i class="entry-dot"></i>' : ""}
${hasPeriod ? '<i class="period-dot"></i>' : ""}
</span>
`;

button.addEventListener("click", () => {
selectedCalendarDate = date;
renderCalendar();
renderSelectedDate();
});

grid.appendChild(button);
}

renderSelectedDate();
}

function renderSelectedDate() {
const date = selectedCalendarDate;
$("selectedDateLabel").textContent = formatDate(date);

const container = $("selectedDateDetails");
container.innerHTML = "";

const dayAppointments = appointments.filter(a => a.appointment_date === date);
const dayEntries = healthEntries.filter(e => e.entry_date === date);
const dayPeriods = periodLogs.filter(p => p.period_date === date);

if (!dayAppointments.length && !dayEntries.length && !dayPeriods.length) {
container.innerHTML = '<p class="muted">Nothing recorded for this date.</p>';
return;
}

dayAppointments.forEach(item => {
const card = document.createElement("article");
card.className = "entry-card";
card.innerHTML = `
<h3>Appointment · ${escapeHTML(item.doctor_name || "Visit")}</h3>
${item.appointment_time ? `<p>${escapeHTML(formatTime(item.appointment_time))}</p>` : ""}
${item.location ? `<p>${escapeHTML(item.location)}</p>` : ""}
${item.reason ? `<p>${escapeHTML(item.reason)}</p>` : ""}
`;
container.appendChild(card);
});

dayEntries.forEach(entry => {
const card = document.createElement("article");
card.className = "entry-card";
const isPain = entry.pain_level !== null && entry.pain_level !== undefined;
card.innerHTML = `
<h3>${isPain ? "Pain entry" : "Symptom entry"}</h3>
${isPain ? `<p>Pain: ${escapeHTML(entry.pain_level)}/10</p>` : ""}
${!isPain && entry.energy_level !== null ? `<p>Energy: ${escapeHTML(entry.energy_level)}/10</p>` : ""}
${entry.symptoms ? `<p>${escapeHTML(entry.symptoms)}</p>` : ""}
`;
container.appendChild(card);
});

dayPeriods.forEach(item => {
const card = document.createElement("article");
card.className = "entry-card";
card.innerHTML = `
<h3>Period day</h3>
${item.flow ? `<p>Flow: ${escapeHTML(item.flow)}</p>` : ""}
${item.symptoms ? `<p>Symptoms: ${escapeHTML(item.symptoms)}</p>` : ""}
${item.notes ? `<p>${escapeHTML(item.notes)}</p>` : ""}
`;
container.appendChild(card);
});
}

$("prevMonthBtn").addEventListener("click", () => {
calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
renderCalendar();
});

$("nextMonthBtn").addEventListener("click", () => {
calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
renderCalendar();
});

// ==========================================
// PERIOD TRACKER
// ==========================================

function periodStorageKey() {
return currentUser ? `hearwell_period_${currentUser.id}` : "";
}

function updatePeriodDisplay() {
const enabled = localStorage.getItem(periodStorageKey()) === "true";
$("periodToggle").checked = enabled;

if (enabled) show($("periodCard"));
else hide($("periodCard"));
}

$("saveSettingsBtn").addEventListener("click", () => {
if (!currentUser) return;

localStorage.setItem(periodStorageKey(), String($("periodToggle").checked));
updatePeriodDisplay();

showMessage("settingsMsg", "Your settings have been saved.", "success");
});

async function loadPeriodLogs() {
if (!currentUser) return;

try {
const { data, error } = await db
.from("period_logs")
.select("*")
.eq("user_id", currentUser.id)
.order("period_date", { ascending: true });

if (error) throw error;

periodLogs = data || [];
renderPeriodCalendar();
renderCalendar();
} catch (error) {
console.error("Period logs:", error);
$("periodCalendarGrid").innerHTML =
'<p class="form-message error">Could not load period records. Check that you ran the period tracker SQL setup.</p>';
}
}

function renderPeriodCalendar() {
const grid = $("periodCalendarGrid");
if (!grid) return;

const year = periodMonth.getFullYear();
const month = periodMonth.getMonth();

$("periodMonthTitle").textContent =
periodMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });

grid.innerHTML = "";

const firstDay = new Date(year, month, 1).getDay();
const daysInMonth = new Date(year, month + 1, 0).getDate();

for (let i = 0; i < firstDay; i++) {
const blank = document.createElement("div");
blank.className = "calendar-day empty";
grid.appendChild(blank);
}

for (let day = 1; day <= daysInMonth; day++) {
const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const isPeriod = periodLogs.some(item => item.period_date === date);

const button = document.createElement("button");
button.type = "button";
button.className = "calendar-day period-day";
if (isPeriod) button.classList.add("period-selected");
if (date === selectedPeriodDate) button.classList.add("selected");

button.textContent = day;

button.addEventListener("click", () => {
selectedPeriodDate = date;
$("periodDate").value = date;
loadPeriodFormForDate(date);
renderPeriodCalendar();
});

grid.appendChild(button);
}
}

function loadPeriodFormForDate(date) {
const item = periodLogs.find(p => p.period_date === date);

$("periodDate").value = date;
$("periodFlow").value = item?.flow || "";
$("periodSymptoms").value = item?.symptoms || "";
$("periodNotes").value = item?.notes || "";

$("periodSelectedTitle").textContent = item
? `Period day · ${formatDate(date)}`
: `Record a period day · ${formatDate(date)}`;

if (item) show($("removePeriodBtn"));
else hide($("removePeriodBtn"));

showMessage("periodMsg", "");
}

$("periodDate").addEventListener("change", () => {
selectedPeriodDate = $("periodDate").value;
loadPeriodFormForDate(selectedPeriodDate);
renderPeriodCalendar();
});

$("savePeriodBtn").addEventListener("click", async () => {
if (!currentUser) return;

const date = $("periodDate").value;
if (!date) {
showMessage("periodMsg", "Please choose a date.", "error");
return;
}

const record = {
user_id: currentUser.id,
period_date: date,
flow: $("periodFlow").value || null,
symptoms: $("periodSymptoms").value.trim(),
notes: $("periodNotes").value.trim()
};

try {
const { error } = await db
.from("period_logs")
.upsert(record, { onConflict: "user_id,period_date" });

if (error) throw error;

showMessage("periodMsg", "Period day saved.", "success");
await loadPeriodLogs();
loadPeriodFormForDate(date);
} catch (error) {
console.error(error);
showMessage("periodMsg", error.message || "Could not save this date.", "error");
}
});

$("removePeriodBtn").addEventListener("click", async () => {
if (!currentUser) return;

const date = $("periodDate").value;
if (!confirm("Remove this period day from your tracker?")) return;

try {
const { error } = await db
.from("period_logs")
.delete()
.eq("user_id", currentUser.id)
.eq("period_date", date);

if (error) throw error;

await loadPeriodLogs();
loadPeriodFormForDate(date);
showMessage("periodMsg", "Period day removed.", "success");
} catch (error) {
showMessage("periodMsg", error.message || "Could not remove this date.", "error");
}
});

$("periodPrevBtn").addEventListener("click", () => {
periodMonth = new Date(periodMonth.getFullYear(), periodMonth.getMonth() - 1, 1);
renderPeriodCalendar();
});

$("periodNextBtn").addEventListener("click", () => {
periodMonth = new Date(periodMonth.getFullYear(), periodMonth.getMonth() + 1, 1);
renderPeriodCalendar();
});

// ==========================================
// LEARNING PAGE
// ==========================================

function updateLearningPage() {
const container = $("learnConditions");
container.innerHTML = "";

const conditions = currentProfile?.conditions || [];

if (!conditions.length) {
container.innerHTML = `
<div class="panel">
<h3>Choose your conditions</h3>
<p class="muted">Add conditions in your profile to see related educational information here.</p>
</div>
`;
return;
}

conditions.forEach(condition => {
const information = conditionInformation[condition] ||
"HearWell does not yet have a verified educational guide for this condition. More information may be added after medical review.";

const card = document.createElement("article");
card.className = "learn-condition";

card.innerHTML = `
<h3>${escapeHTML(condition)}</h3>
<p>${escapeHTML(information)}</p>
<p class="small-note">General educational information, not medical advice.</p>
`;

container.appendChild(card);
});
}

// ==========================================
// PROFILE EDITING
// ==========================================

function openProfileEditor() {
if (!currentProfile) return;

$("profileAge").value = currentProfile.age || "";
$("profileGender").value = currentProfile.gender || "";
$("profileGenderOther").value = currentProfile.gender_other || "";

const conditions = currentProfile.conditions || [];
setConditionCheckboxes("editCondition", conditions);

const known = [...autoimmuneConditions, ...chronicConditions];

$("editCustomConditions").value = conditions
.filter(condition => !known.includes(condition))
.join(", ");

show($("profileModal"));
}

$("profileBtn").addEventListener("click", openProfileEditor);
$("profileBtn2").addEventListener("click", openProfileEditor);
$("editConditionsBtn").addEventListener("click", openProfileEditor);

$("closeProfile").addEventListener("click", () => hide($("profileModal")));

$("saveProfileBtn").addEventListener("click", async () => {
const age = Number($("profileAge").value);

if (!Number.isInteger(age) || age < 13 || age > 120) {
showMessage("profileMsg", "Please enter a valid age of 13 or older.", "error");
return;
}

try {
const conditions = getAllSelectedConditions("editCondition", "editCustomConditions");

await saveProfile({
age,
gender: $("profileGender").value,
gender_other: $("profileGenderOther").value.trim(),
conditions
});

updateConditionDisplay();
updateLearningPage();
updateProfileSummary();
hide($("profileModal"));
} catch (error) {
showMessage("profileMsg", error.message || "Unable to save profile.", "error");
}
});

function updateProfileSummary() {
if (!currentProfile) return;

$("profileSummary").innerHTML = `
<p><strong>Age:</strong> ${escapeHTML(currentProfile.age || "Not provided")}</p>
<p><strong>Gender:</strong> ${escapeHTML(currentProfile.gender || "Not provided")}</p>
<p><strong>Conditions:</strong> ${escapeHTML((currentProfile.conditions || []).join(", ") || "None selected")}</p>
`;
}

// ==========================================
// EXPORT DATA
// ==========================================

$("exportBtn").addEventListener("click", async () => {
try {
const results = await Promise.all([
db.from("entries").select("*").eq("user_id", currentUser.id),
db.from("appointments").select("*").eq("user_id", currentUser.id),
db.from("period_logs").select("*").eq("user_id", currentUser.id)
]);

for (const result of results) {
if (result.error) throw result.error;
}

const exportData = {
exportedAt: new Date().toISOString(),
profile: currentProfile,
healthEntries: results[0].data || [],
appointments: results[1].data || [],
periodLogs: results[2].data || []
};

const blob = new Blob(
[JSON.stringify(exportData, null, 2)],
{ type: "application/json" }
);

const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = "hearwell-my-health-data.json";
link.click();
URL.revokeObjectURL(url);
} catch (error) {
alert("Unable to export your information: " + error.message);
}
});

// ==========================================
// PRIVACY POLICY AND TERMS
// ==========================================

const legalContent = {
privacy: `
<h3>HearWell Privacy Policy — Draft</h3>
<p><strong>Last updated:</strong> December 21, 2026</p>
<p>HearWell is a personal health awareness and tracking application. This policy must be checked against the actual app, hosting, database, and third-party services before public launch.</p>

<h3>Information collected</h3>
<ul>
<li>Email address and account authentication information.</li>
<li>Age and optional profile information.</li>
<li>Conditions selected by the user.</li>
<li>Pain, symptoms, energy levels, medication notes, and personal notes.</li>
<li>Appointment dates, healthcare professional names, locations, and appointment notes.</li>
<li>Optional period dates, flow information, symptoms, and notes.</li>
</ul>

<h3>How information is used</h3>
<p>Information is used to provide account access, save and display personal tracking records, organize appointments, and provide general educational information.</p>

<h3>Storage and security</h3>
<p>HearWell uses Supabase for authentication and database storage. Access policies should ensure each user can only access their own records. No online service can guarantee absolute security.</p>

<h3>Sharing</h3>
<p>HearWell does not intend to sell personal health information or use it for targeted health advertising. Supabase and the app hosting provider may process information to operate the service. Their current privacy policies should be reviewed.</p>

<h3>Your choices</h3>
<p>You can export your tracker records from the Calendar section. The delete tracker data option removes tracker records but does not delete your login account or profile. A secure account deletion process must be implemented separately.</p>

<h3>Children and age requirements</h3>
<p>This version is configured for users aged 13 or older. It does not provide a verified parent or guardian consent process for children under 13.</p>

<h3>Health information</h3>
<p>HearWell is not a healthcare provider, does not monitor emergencies, and does not provide diagnosis or treatment.</p>

<h3>Contact</h3>
<p>A real privacy contact email and the identity of the app operator must be added before public launch.</p>
<p><strong>Important:</strong> This is a draft, not a certification of legal compliance. Have the final policy reviewed before releasing the app publicly.</p>
`,

terms: `
<h3>HearWell Terms of Use and Medical Disclaimer — Draft</h3>
<p>HearWell is intended as a personal health tracking and general educational tool.</p>

<h3>Not medical advice</h3>
<p>HearWell does not diagnose, treat, cure, or prevent medical conditions. Information in the application is for general education only.</p>

<h3>Healthcare professionals</h3>
<p>Consult a qualified healthcare professional about symptoms, diagnoses, medications, and treatment decisions.</p>

<h3>Emergencies</h3>
<p>HearWell is not monitored by medical professionals and is not an emergency service. Contact emergency services when necessary.</p>

<h3>Account responsibility</h3>
<p>Keep your login credentials private. Do not share your account with other people.</p>

<h3>Personal information</h3>
<p>Only enter information you are comfortable storing in your account. Review the Privacy Policy to understand how information is handled.</p>

<h3>Changes</h3>
<p>These draft terms may be updated as HearWell changes. They require review before public release.</p>
`
};

function openLegal(type) {
$("legalTitle").textContent =
type === "privacy" ? "Privacy Policy" : "Terms & Medical Disclaimer";

$("legalContent").innerHTML = legalContent[type] || "";
show($("legalModal"));
}

document.querySelectorAll("[data-legal]").forEach(button => {
button.addEventListener("click", () => openLegal(button.dataset.legal));
});

$("closeLegal").addEventListener("click", () => hide($("legalModal")));
$("legalDone").addEventListener("click", () => hide($("legalModal")));

// ==========================================
// DELETE TRACKER DATA
// ==========================================

$("deleteAccountBtn").addEventListener("click", () => {
show($("confirmModal"));
});

$("cancelDelete").addEventListener("click", () => {
hide($("confirmModal"));
});

$("confirmDelete").addEventListener("click", async () => {
if (!currentUser) return;

try {
const tables = ["entries", "appointments", "period_logs"];

for (const table of tables) {
const { error } = await db
.from(table)
.delete()
.eq("user_id", currentUser.id);

if (error) throw error;
}

await Promise.all([
loadEntries(),
loadAppointments(),
loadPeriodLogs()
]);

showMessage(
"deleteMsg",
"Your tracker records, appointments, and period records have been deleted. Your login and profile remain active.",
"success"
);
} catch (error) {
console.error(error);
showMessage(
"deleteMsg",
"Some records may not have been deleted: " + error.message,
"error"
);
}
});

// ==========================================
// LOG OUT
// ==========================================

async function logout() {
const { error } = await db.auth.signOut();

if (error) {
alert(error.message);
return;
}

currentUser = null;
currentProfile = null;
appointments = [];
healthEntries = [];
periodLogs = [];

hide($("dashboardView"));
hide($("logoutBtn"));
show($("authView"));

$("connectionStatus").textContent = "Not signed in";
}

$("logoutBtn").addEventListener("click", logout);

// ==========================================
// INITIALIZE APP
// ==========================================

async function initializeApp() {
initializeConditionOptions();

$("painDate").value = today();
$("symptomDate").value = today();
$("appointmentDate").value = today();
$("periodDate").value = today();

try {
const { data, error } = await db.auth.getSession();
if (error) throw error;

if (data.session) {
currentUser = data.session.user;
await loadDashboard();
}
} catch (error) {
console.error("HearWell initialization:", error);
}

db.auth.onAuthStateChange((event, session) => {
if (event === "SIGNED_OUT") {
currentUser = null;
currentProfile = null;
hide($("dashboardView"));
show($("authView"));
hide($("logoutBtn"));
$("connectionStatus").textContent = "Not signed in";
}
});
}

initializeApp();

// ==========================================
// END OF HEARWELL
// ==========================================
