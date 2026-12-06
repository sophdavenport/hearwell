// ==========================================
// HEARWELL — MAIN JAVASCRIPT
// ==========================================

// KEEP YOUR EXISTING SUPABASE CREDENTIALS
const SUPABASE_URL = "https://snuktfammdnferqkjlcb.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_86VQ64PGjQQwOBFuqk8F7Q_-JuzxVCF";

const { createClient } = supabase;

const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// CONDITIONS
// ==========================================

const autoimmuneConditions = [
"Rheumatoid arthritis",
"Lupus",
"Multiple sclerosis",
"Hashimoto's disease",
"Graves' disease",
"Psoriasis",
"Psoriatic arthritis",
"Crohn's disease",
"Ulcerative colitis",
"Type 1 diabetes",
"Ankylosing spondylitis",
"Other autoimmune condition"
];

const chronicConditions = [
"Fibromyalgia",
"POTS",
"Dysautonomia",
"Chronic fatigue syndrome",
"Endometriosis",
"PCOS",
"Migraine",
"Chronic pain",
"Asthma",
"Ehlers-Danlos syndrome",
"Arthritis",
"Other chronic condition"
];

const conditionInformation = {
"Rheumatoid arthritis":
"Rheumatoid arthritis is an autoimmune condition that can cause inflammation in the joints. It may involve joint pain, stiffness, and swelling.",

"Lupus":
"Lupus is a chronic autoimmune disease that can affect different parts of the body, including the joints, skin, kidneys, and other organs.",

"Multiple sclerosis":
"Multiple sclerosis is a condition involving the central nervous system. It can affect communication between the brain and the rest of the body.",

"Hashimoto's disease":
"Hashimoto's disease is an autoimmune condition affecting the thyroid. It can lead to an underactive thyroid.",

"Graves' disease":
"Graves' disease is an autoimmune condition that can cause the thyroid to become overactive.",

"Psoriasis":
"Psoriasis is a chronic inflammatory condition that commonly affects the skin and can cause patches of irritation.",

"Psoriatic arthritis":
"Psoriatic arthritis is an inflammatory arthritis associated with psoriasis. It can affect joints and other areas.",

"Crohn's disease":
"Crohn's disease is a chronic inflammatory bowel disease that can affect different parts of the digestive tract.",

"Ulcerative colitis":
"Ulcerative colitis is a chronic inflammatory bowel disease affecting the lining of the large intestine.",

"Type 1 diabetes":
"Type 1 diabetes is an autoimmune condition in which the body does not produce enough insulin.",

"Ankylosing spondylitis":
"Ankylosing spondylitis is a type of inflammatory arthritis that primarily affects the spine.",

"Fibromyalgia":
"Fibromyalgia is a chronic condition commonly associated with widespread pain, fatigue, and sleep difficulties.",

"POTS":
"Postural orthostatic tachycardia syndrome (POTS) is a form of autonomic dysfunction that affects how the body regulates heart rate when changing position.",

"Dysautonomia":
"Dysautonomia describes disorders affecting the autonomic nervous system, which helps regulate automatic body functions.",

"Chronic fatigue syndrome":
"Myalgic encephalomyelitis/chronic fatigue syndrome (ME/CFS) is a complex chronic illness associated with significant fatigue and other symptoms.",

"Endometriosis":
"Endometriosis is a chronic condition in which tissue similar to the uterine lining grows outside the uterus.",

"PCOS":
"Polycystic ovary syndrome (PCOS) is a hormonal condition that can affect menstrual cycles and other aspects of health.",

"Migraine":
"Migraine is a neurological condition that can cause recurring headaches and other symptoms.",

"Chronic pain":
"Chronic pain is pain that persists or recurs over an extended period. It can affect daily activities and quality of life.",

"Asthma":
"Asthma is a chronic condition affecting the airways and can cause breathing difficulties.",

"Ehlers-Danlos syndrome":
"Ehlers-Danlos syndromes are a group of connective tissue disorders. Different types can affect joints, skin, and other body systems.",

"Arthritis":
"Arthritis refers to conditions involving inflammation or damage in joints, often associated with pain and stiffness."
};

// ==========================================
// APP STATE
// ==========================================

let currentUser = null;
let currentProfile = null;
let currentPage = "homePage";

// ==========================================
// ELEMENT HELPERS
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
const local = new Date(
date.getTime() - date.getTimezoneOffset() * 60000
);
return local.toISOString().slice(0, 10);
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
checkbox.id = `${prefix}_${index}`;

const text = document.createElement("span");
text.textContent = condition;

label.append(checkbox, text);
container.appendChild(label);
});
}

function initializeConditionOptions() {
createConditionCheckboxes(
"autoimmuneOptions",
autoimmuneConditions,
"signupCondition"
);

createConditionCheckboxes(
"chronicOptions",
chronicConditions,
"signupCondition"
);

createConditionCheckboxes(
"editAutoimmuneOptions",
autoimmuneConditions,
"editCondition"
);

createConditionCheckboxes(
"editChronicOptions",
chronicConditions,
"editCondition"
);
}

function getCheckedConditions(prefix) {
return Array.from(
document.querySelectorAll(
`input[name="${prefix}"]:checked`
)
).map(input => input.value);
}

function getCustomConditions(id) {
return $(id).value
.split(",")
.map(value => value.trim())
.filter(Boolean);
}

function getAllSelectedConditions(prefix, customId) {
return [
...new Set([
...getCheckedConditions(prefix),
...getCustomConditions(customId)
])
].slice(0, 30);
}

function setConditionCheckboxes(prefix, conditions) {
document.querySelectorAll(
`input[name="${prefix}"]`
).forEach(input => {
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
showMessage(
"signupMsg",
"You must be at least 13 to create an account here. Under-13 accounts require a verified parent or guardian process.",
"error"
);
return;
}

if (password.length < 8) {
showMessage(
"signupMsg",
"Please use a password with at least 8 characters.",
"error"
);
return;
}

if (!$("privacyConsent").checked ||
!$("termsConsent").checked) {
showMessage(
"signupMsg",
"Please read and accept the privacy policy and terms.",
"error"
);
return;
}

const conditions = getAllSelectedConditions(
"signupCondition",
"customConditions"
);

const submitButton = $("signupSubmit");
submitButton.disabled = true;
submitButton.textContent = "Creating account...";

try {
const { data, error } = await db.auth.signUp({
email,
password,
options: {
data: {
age,
gender,
gender_other: genderOther,
conditions
}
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

showMessage(
"signupMsg",
"Your account was created!",
"success"
);
} else {
showMessage(
"signupMsg",
"Account created! Please check your email for the confirmation link. After confirming, log in.",
"success"
);
}

} catch (error) {
console.error(error);

showMessage(
"signupMsg",
error.message || "Unable to create your account.",
"error"
);
} finally {
submitButton.disabled = false;
submitButton.textContent = "Create my account";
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
const { data, error } = await db.auth.signInWithPassword({
email,
password
});

if (error) throw error;

currentUser = data.user;

await loadDashboard();

} catch (error) {
showMessage(
"loginMsg",
error.message || "Login failed.",
"error"
);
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
// LOAD DASHBOARD
// ==========================================

async function loadDashboard() {
try {
if (!currentUser) return;

await loadProfile();

hide($("authView"));
show($("dashboardView"));
show($("logoutBtn"));

$("connectionStatus").textContent = "Signed in";

const name = currentUser.email.split("@")[0];

$("greeting").textContent = `Welcome, ${name}`;

updateConditionDisplay();
updatePeriodDisplay();
updateProfileSummary();
updateLearningPage();

$("painDate").value = today();
$("symptomDate").value = today();

await loadEntries();

navigateTo("homePage");

} catch (error) {
console.error(error);
alert(
"We could not load your profile. Please check your Supabase tables and permissions."
);
}
}

// ==========================================
// CONDITIONS DISPLAY
// ==========================================

function updateConditionDisplay() {
const container = $("conditionTags");
container.innerHTML = "";

const conditions = currentProfile?.conditions || [];

if (!conditions.length) {
container.innerHTML =
'<span class="muted">No conditions selected yet.</span>';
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
// PAGE NAVIGATION
// ==========================================

function navigateTo(pageId) {
document.querySelectorAll(".page-section").forEach(section => {
hide(section);
});

show($(pageId));
currentPage = pageId;

document.querySelectorAll(".nav-item").forEach(button => {
button.classList.toggle(
"active",
button.dataset.page === pageId
);
});

window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
button.addEventListener("click", () => {
navigateTo(button.dataset.page);
});
});

$("overviewBtn").addEventListener("click", () => {
navigateTo("painPage");
});

$("premiumBtn").addEventListener("click", () => {
navigateTo("premiumPage");
});

$("premiumBtnLearn").addEventListener("click", () => {
navigateTo("premiumPage");
});

// ==========================================
// PAIN TRACKING
// ==========================================

$("painLevel").addEventListener("input", () => {
$("painLabel").textContent =
`${$("painLevel").value} / 10`;
});

$("painForm").addEventListener("submit", async event => {
event.preventDefault();

if (!currentUser) return;

try {
const location = $("painLocation").value.trim();
const description = $("painDescription").value.trim();

const { error } = await db.from("entries").insert({
user_id: currentUser.id,
entry_date: $("painDate").value,
pain_level: Number($("painLevel").value),
energy_level: null,
symptoms: description,
medications: "",
notes: location
? `Pain location: ${location}`
: ""
});

if (error) throw error;

showMessage(
"painMsg",
"Your pain entry has been saved.",
"success"
);

$("painForm").reset();
$("painDate").value = today();
$("painLabel").textContent = "0 / 10";

await loadEntries();

} catch (error) {
console.error(error);

showMessage(
"painMsg",
error.message || "Could not save your entry.",
"error"
);
}
});

// ==========================================
// SYMPTOM TRACKING
// ==========================================

$("energyLevel").addEventListener("input", () => {
$("energyLabel").textContent =
`${$("energyLevel").value} / 10`;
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

showMessage(
"symptomMsg",
"Your symptom entry has been saved.",
"success"
);

$("symptomForm").reset();
$("symptomDate").value = today();
$("energyLevel").value = 5;
$("energyLabel").textContent = "5 / 10";

await loadEntries();

} catch (error) {
console.error(error);

showMessage(
"symptomMsg",
error.message || "Could not save your entry.",
"error"
);
}
});

// ==========================================
// CALENDAR / HISTORY
// ==========================================

async function loadEntries() {
if (!currentUser) return;

const container = $("entriesList");

container.innerHTML =
'<p class="muted">Loading your entries...</p>';

try {
const { data, error } = await db
.from("entries")
.select("*")
.eq("user_id", currentUser.id)
.order("entry_date", { ascending: false })
.limit(100);

if (error) throw error;

if (!data || data.length === 0) {
container.innerHTML =
'<p class="muted">No entries yet. Your saved check-ins will appear here.</p>';
return;
}

container.innerHTML = "";

data.forEach(entry => {
const card = document.createElement("article");
card.className = "entry-card";

const isPain = entry.pain_level !== null &&
entry.pain_level !== undefined;

const title = isPain ? "Pain entry" : "Symptom entry";

let details = "";

if (isPain) {
details += `<p><strong>Pain level:</strong> ${escapeHTML(entry.pain_level)}/10</p>`;
} else {
details += `<p><strong>Energy level:</strong> ${escapeHTML(entry.energy_level ?? "Not recorded")}/10</p>`;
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
<h3>${title}</h3>
<p class="muted">${escapeHTML(entry.entry_date)}</p>
${details}
`;

container.appendChild(card);
});

} catch (error) {
console.error(error);

container.innerHTML =
'<p class="form-message error">Unable to load entries. Check your database permissions.</p>';
}
}

$("refreshBtn").addEventListener("click", loadEntries);

// ==========================================
// EXPORT HEALTH DATA
// ==========================================

$("exportBtn").addEventListener("click", async () => {
try {
const { data, error } = await db
.from("entries")
.select("*")
.eq("user_id", currentUser.id)
.order("entry_date", { ascending: false });

if (error) throw error;

const exportData = {
exportedAt: new Date().toISOString(),
profile: currentProfile,
entries: data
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
// PREMIUM INFORMATION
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
const information =
conditionInformation[condition] ||
"HearWell does not yet have a verified educational guide for this condition. More information will be added after medical review.";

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
// PERIOD TRACKER SETTINGS
// ==========================================

function periodStorageKey() {
return currentUser
? `hearwell_period_${currentUser.id}`
: "";
}

function updatePeriodDisplay() {
const enabled = localStorage.getItem(periodStorageKey()) === "true";

$("periodToggle").checked = enabled;

if (enabled) {
show($("periodCard"));
} else {
hide($("periodCard"));
}
}

$("saveSettingsBtn").addEventListener("click", () => {
if (!currentUser) return;

localStorage.setItem(
periodStorageKey(),
String($("periodToggle").checked)
);

updatePeriodDisplay();

showMessage(
"settingsMsg",
"Your settings have been saved.",
"success"
);
});

// ==========================================
// PROFILE EDITING
// ==========================================

function openProfileEditor() {
if (!currentProfile) return;

$("profileAge").value = currentProfile.age || "";
$("profileGender").value = currentProfile.gender || "";
$("profileGenderOther").value =
currentProfile.gender_other || "";

const conditions = currentProfile.conditions || [];

setConditionCheckboxes("editCondition", conditions);

const known = [
...autoimmuneConditions,
...chronicConditions
];

$("editCustomConditions").value = conditions
.filter(condition => !known.includes(condition))
.join(", ");

show($("profileModal"));
}

$("profileBtn").addEventListener("click", openProfileEditor);
$("profileBtn2").addEventListener("click", openProfileEditor);
$("editConditionsBtn").addEventListener("click", openProfileEditor);

$("closeProfile").addEventListener("click", () => {
hide($("profileModal"));
});

$("saveProfileBtn").addEventListener("click", async () => {
const age = Number($("profileAge").value);

if (!Number.isInteger(age) || age < 13 || age > 120) {
showMessage(
"profileMsg",
"Please enter a valid age of 13 or older.",
"error"
);
return;
}

try {
const conditions = getAllSelectedConditions(
"editCondition",
"editCustomConditions"
);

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
showMessage(
"profileMsg",
error.message || "Unable to save profile.",
"error"
);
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
// PRIVACY POLICY AND TERMS
// ==========================================

const legalContent = {
privacy: `
<h3>HearWell Privacy Policy — Draft</h3>
<p><strong>Last updated:</strong> December 2026</p>

<p>HearWell is a health awareness and personal tracking application. This draft describes intended data practices and must be reviewed and finalized before public launch.</p>

<h3>Information collected</h3>
<ul>
<li>Email address and account authentication information.</li>
<li>Age and optional gender information.</li>
<li>Chronic conditions selected by the user.</li>
<li>Pain, symptoms, energy levels, and personal notes.</li>
</ul>

<h3>How information is used</h3>
<p>Information is intended to support account access, personal tracking, calendar history, and educational features.</p>

<h3>Storage</h3>
<p>HearWell uses Supabase for account authentication and database storage. Database access must be protected by correctly configured Row Level Security policies.</p>

<h3>Health information</h3>
<p>Health information is sensitive. Do not enter information you do not want stored in your account. HearWell is not a medical provider and does not provide emergency monitoring.</p>

<h3>Sharing</h3>
<p>HearWell does not intend to sell personal health information. Any third-party services, analytics, processors, or disclosures must be accurately identified in the final policy before launch.</p>

<h3>Your choices</h3>
<p>Users should be able to access and export their information and request deletion. Full account deletion must be supported by a secure server-side process.</p>

<h3>Children and age requirements</h3>
<p>This version only permits accounts for users aged 13 or older. Accounts for children under 13 require a verified parent or guardian consent system that is not yet implemented.</p>

<h3>Contact</h3>
<p>A real HearWell privacy contact address must be added before public launch.</p>
`,

terms: `
<h3>HearWell Terms of Use and Medical Disclaimer — Draft</h3>

<p>By using HearWell, you agree to use it as a personal health tracking and educational tool.</p>

<h3>Not medical advice</h3>
<p>HearWell does not diagnose, treat, cure, or prevent medical conditions. Information in the application is for general education only.</p>

<h3>Healthcare professionals</h3>
<p>Always consult a qualified healthcare professional about symptoms, diagnoses, medications, and treatment decisions.</p>

<h3>Emergencies</h3>
<p>HearWell is not monitored by medical professionals and is not an emergency service. Contact emergency services when necessary.</p>

<h3>Account responsibility</h3>
<p>Keep your login credentials private. Do not share your account with other people.</p>

<h3>Premium</h3>
<p>The planned Premium service costs $2.99 per month. Subscription payments are not active in this version. Features and billing terms must be finalized before subscriptions are offered.</p>

<h3>Privacy</h3>
<p>Your use of HearWell is also subject to its Privacy Policy.</p>

<p>These draft terms require legal review before public release.</p>
`
};

function openLegal(type) {
const isPrivacy = type === "privacy";

$("legalTitle").textContent = isPrivacy
? "Privacy Policy"
: "Terms & Medical Disclaimer";

$("legalContent").innerHTML =
legalContent[type] || "";

show($("legalModal"));
}

document.querySelectorAll("[data-legal]").forEach(button => {
button.addEventListener("click", () => {
openLegal(button.dataset.legal);
});
});

$("closeLegal").addEventListener("click", () => {
hide($("legalModal"));
});

$("legalDone").addEventListener("click", () => {
hide($("legalModal"));
});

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
try {
const { error } = await db
.from("entries")
.delete()
.eq("user_id", currentUser.id);

if (error) throw error;

showMessage(
"deleteMsg",
"Tracker entries deleted. Your login account is still active.",
"success"
);

await loadEntries();

} catch (error) {
showMessage(
"deleteMsg",
error.message || "Unable to delete entries.",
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

hide($("dashboardView"));
hide($("logoutBtn"));
show($("authView"));

$("connectionStatus").textContent = "Not signed in";
}

$("logoutBtn").addEventListener("click", logout);

// ==========================================
// AUTHENTICATION SESSION
// ==========================================

async function initializeApp() {
initializeConditionOptions();

$("painDate").value = today();
$("symptomDate").value = today();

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
// END OF HEARWELL JAVASCRIPT
// ==========================================

