/* HearWell prototype.
Never place a Supabase service-role key in browser code. */

const SUPABASE_URL = "https://snuktfammdnferqkjlcb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_86VQ64PGjQQwOBFuqk8F7Q_-JuzxVCF";

const db = (window.supabase &&
SUPABASE_URL.startsWith("https://") &&
!SUPABASE_ANON_KEY.includes("YOUR_"))
? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
: null;

const AUTOIMMUNE = [
"Lupus (SLE)",
"Rheumatoid arthritis",
"Psoriatic arthritis",
"Multiple sclerosis (MS)",
"Hashimoto's thyroiditis",
"Graves' disease",
"Type 1 diabetes",
"Sjögren's disease",
"Crohn's disease",
"Ulcerative colitis",
"Celiac disease",
"Ankylosing spondylitis",
"Myasthenia gravis",
"Other autoimmune condition"
];

const CHRONIC = [
"Chronic pain",
"Fibromyalgia",
"POTS",
"Dysautonomia",
"Ehlers-Danlos syndrome (EDS)",
"Chronic migraine",
"ME/CFS",
"Asthma",
"Endometriosis",
"Epilepsy",
"IBS",
"Chronic kidney disease",
"Other chronic condition"
];

const PRIVACY_TEXT = `
<h3>HearWell Privacy Policy — Draft</h3>
<p><strong>Last updated: November 29, 2026.</strong>
This draft is not legal advice or a compliance guarantee.
It must be reviewed and adapted before the app is offered to real users.</p>

<h3>Information the prototype may collect</h3>
<p>HearWell may collect account email, age, optional gender details,
selected conditions, check-in dates, pain and energy ratings,
symptom descriptions, medication/treatment notes, and other
notes users choose to enter.</p>

<h3>How information may be used</h3>
<p>Information is intended to support personal tracking, display
saved check-ins, and personalize the app. Do not use health data
for advertising or sell it. This prototype does not include analytics
or ad integrations by design, but hosting and service providers
may process technical data.</p>

<h3>Storage and service providers</h3>
<p>Account and tracker records may be stored using Supabase.
Supabase and website hosting providers may process information
as service providers. The operator must configure access controls,
retention, backups, and security appropriately. The app cannot
promise absolute security.</p>

<h3>Sharing</h3>
<p>Do not share user health information except as disclosed in a
complete policy, with appropriately authorized service providers,
or where required by law. This prototype has not been independently
audited.</p>

<h3>Choices and deletion</h3>
<p>Users can export check-in records and request account deletion
from the app. Deletion depends on the database and account
configuration being correct; backups or provider retention may
mean deletion is not immediate from every system. Contact the
app operator with privacy requests.</p>

<h3>Children and teens</h3>
<p>HearWell is not currently prepared for public use by children
or teens. Age-specific consent, privacy, and legal requirements
must be reviewed before allowing minors to use the service.
Do not collect information from children under 13 through
this prototype.</p>

<h3>Changes and contact</h3>
<p>The operator should publish a contact address and update this
policy whenever practices change. This draft contains no contact
address yet; add a real, monitored contact method before launch.</p>
`;

const TERMS_TEXT = `
<h3>HearWell Terms of Use & Medical Disclaimer — Draft</h3>
<p><strong>Last updated: November 29, 2026.</strong>
These are starter terms only and have not been reviewed by a lawyer.</p>

<h3>Informational and tracking use only</h3>
<p>HearWell is a personal health awareness and tracking tool.
It is not a medical provider, does not provide diagnoses or
treatment, and does not create a doctor-patient relationship.</p>

<h3>No medical advice or emergency use</h3>
<p>Information in HearWell is not a substitute for professional
medical advice, diagnosis, or treatment. Do not use HearWell to
make medical decisions or to seek emergency help. For urgent
or emergency concerns, contact appropriate local emergency
services or a qualified clinician.</p>

<h3>User-entered information</h3>
<p>Users are responsible for the information they choose to enter.
Avoid entering information that is not needed for personal tracking.
No guarantee is made that records will always be accurate,
complete, available, or retained.</p>

<h3>Availability and limitations</h3>
<p>The app is provided as a prototype and may be changed,
interrupted, or discontinued. These terms do not limit rights
that users have under applicable law.</p>

<h3>Privacy</h3>
<p>Use of HearWell is subject to its privacy policy. The privacy
policy must accurately describe actual data practices and must
be updated before launch.</p>
`;

function $(id) {
return document.getElementById(id);
}

function setMsg(id, msg, type = "") {
const el = $(id);
if (el) {
el.textContent = msg;
el.className = "form-message " + type;
}
}

function escapeHtml(s) {
return String(s ?? "").replace(/[&<>"']/g, c => ({
"&": "&amp;",
"<": "&lt;",
">": "&gt;",
'"': "&quot;",
"'": "&#39;"
}[c]));
}

function renderCheckboxes(targetId, values, prefix, selected = []) {
const target = $(targetId);
if (!target) return;

target.innerHTML = values.map(v =>
`<label class="condition-check">
<input type="checkbox" value="${escapeHtml(v)}" name="${prefix}">
<span>${escapeHtml(v)}</span>
</label>`
).join("");

target.querySelectorAll("input").forEach(c => {
c.checked = selected.includes(c.value);
});
}

function checked(prefix) {
return [...document.querySelectorAll(
`input[name="${prefix}"]:checked`
)].map(x => x.value);
}

function customList(s) {
return s.split(",").map(x => x.trim()).filter(Boolean);
}

function allConditions() {
return [
...checked("signupAuto"),
...checked("signupChronic"),
...customList($("customConditions").value)
];
}

function setSelected(prefix, vals) {
document.querySelectorAll(`input[name="${prefix}"]`)
.forEach(c => c.checked = vals.includes(c.value));
}

function activeView(dashboard) {
$("authView").classList.toggle("hidden", dashboard);
$("dashboardView").classList.toggle("hidden", !dashboard);
$("logoutBtn").classList.toggle("hidden", !dashboard);
}

function showSignup() {
$("signupForm").classList.remove("hidden");
$("loginForm").classList.add("hidden");
$("signupTab").classList.add("active");
$("loginTab").classList.remove("active");
}

function showLogin() {
$("loginForm").classList.remove("hidden");
$("signupForm").classList.add("hidden");
$("loginTab").classList.add("active");
$("signupTab").classList.remove("active");
}

function openLegal(kind) {
$("legalTitle").textContent =
kind === "privacy"
? "Privacy Policy"
: "Terms of Use & Medical Disclaimer";

$("legalContent").innerHTML =
kind === "privacy" ? PRIVACY_TEXT : TERMS_TEXT;

$("legalModal").classList.remove("hidden");
}

function closeModal(id) {
$(id).classList.add("hidden");
}

let currentUser = null;
let currentProfile = null;
let currentEntries = [];

function dateNow() {
return new Date().toISOString().slice(0, 10);
}

$("entryDate").value = dateNow();

$("painLevel").addEventListener("input", () => {
$("painLabel").textContent = $("painLevel").value + " / 10";
});

$("energyLevel").addEventListener("input", () => {
$("energyLabel").textContent = $("energyLevel").value + " / 10";
});

renderCheckboxes("autoimmuneOptions", AUTOIMMUNE, "signupAuto");
renderCheckboxes("chronicOptions", CHRONIC, "signupChronic");
renderCheckboxes("editAutoimmuneOptions", AUTOIMMUNE, "editAuto");
renderCheckboxes("editChronicOptions", CHRONIC, "editChronic");

$("loginTab").onclick = showLogin;
$("signupTab").onclick = showSignup;

document.querySelectorAll("[data-legal]").forEach(b => {
b.addEventListener("click", () => openLegal(b.dataset.legal));
});

$("closeLegal").onclick = () => closeModal("legalModal");
$("legalDone").onclick = () => closeModal("legalModal");
$("closeProfile").onclick = () => closeModal("profileModal");

$("profileBtn").onclick = () => openProfile();
$("editConditionsBtn").onclick = () => openProfile();

function openProfile() {
if (!currentProfile) return;

$("profileAge").value = currentProfile.age ?? "";
$("profileGender").value = currentProfile.gender ?? "";
$("profileGenderOther").value = currentProfile.gender_other ?? "";

const c = currentProfile.conditions || [];

setSelected("editAuto", c.filter(x => AUTOIMMUNE.includes(x)));
setSelected("editChronic", c.filter(x => CHRONIC.includes(x)));

$("editCustomConditions").value = c.filter(
x => !AUTOIMMUNE.includes(x) && !CHRONIC.includes(x)
).join(", ");

$("profileModal").classList.remove("hidden");
}

async function saveProfile() {
const conditions = [
...checked("editAuto"),
...checked("editChronic"),
...customList($("editCustomConditions").value)
];

const update = {
age: Number($("profileAge").value) || null,
gender: $("profileGender").value || null,
gender_other: $("profileGenderOther").value.trim() || null,
conditions
};

const { error } = await db.from("profiles")
.update(update)
.eq("id", currentUser.id);

if (error) {
setMsg("profileMsg", "Could not save profile: " + error.message, "error");
return;
}

currentProfile = { ...currentProfile, ...update };
renderProfile();
setMsg("profileMsg", "Saved.", "success");
}

$("saveProfileBtn").onclick = saveProfile;

async function fetchProfile() {
const { data, error } = await db.from("profiles")
.select("*")
.eq("id", currentUser.id)
.maybeSingle();

if (error) {
setMsg("entryMsg", "Profile load error: " + error.message, "error");
return;
}

currentProfile = data;

if (!currentProfile) {
setMsg("entryMsg", "Your profile is missing. Please contact the app administrator.", "error");
return;
}

renderProfile();
}

function renderProfile() {
if (!currentProfile) return;

$("greeting").textContent = "Welcome to HearWell";

const c = currentProfile.conditions || [];

$("profileSummary").innerHTML = `
<p><strong>Age:</strong> ${escapeHtml(currentProfile.age ?? "Not set")}</p>
<p><strong>Gender:</strong> ${escapeHtml(currentProfile.gender || "Not specified")}
${currentProfile.gender_other ? " — " + escapeHtml(currentProfile.gender_other) : ""}</p>
<p><strong>Conditions:</strong></p>
<div class="tag-list">
${c.length
? c.map(x => `<span class="tag">${escapeHtml(x)}</span>`).join("")
: "<span class='muted'>No conditions selected</span>"}
</div>`;
}

async function fetchEntries() {
const { data, error } = await db.from("entries")
.select("*")
.eq("user_id", currentUser.id)
.order("entry_date", { ascending: false })
.limit(100);

if (error) {
$("entriesList").innerHTML =
`<p class="form-message error">${escapeHtml(error.message)}</p>`;
return;
}

currentEntries = data || [];
renderEntries();
}

function renderEntries() {
if (!currentEntries.length) {
$("entriesList").innerHTML =
"<p class='muted'>No check-ins yet. Your first check-in can start here.</p>";
return;
}

$("entriesList").innerHTML = currentEntries.map(e => `
<article class="entry-card">
<h3>${escapeHtml(e.entry_date)} · Pain ${escapeHtml(e.pain_level)}/10 · Energy ${escapeHtml(e.energy_level)}/10</h3>
${e.symptoms ? `<p><strong>Symptoms:</strong> ${escapeHtml(e.symptoms)}</p>` : ""}
${e.medications ? `<p><strong>Medication/treatment notes:</strong> ${escapeHtml(e.medications)}</p>` : ""}
${e.notes ? `<p><strong>Notes:</strong> ${escapeHtml(e.notes)}</p>` : ""}
</article>
`).join("");
}

$("entryForm").addEventListener("submit", async e => {
e.preventDefault();

if (!db || !currentUser) return;

const record = {
user_id: currentUser.id,
entry_date: $("entryDate").value,
pain_level: Number($("painLevel").value),
energy_level: Number($("energyLevel").value),
symptoms: $("symptoms").value.trim() || null,
medications: $("medications").value.trim() || null,
notes: $("notes").value.trim() || null
};

const { error } = await db.from("entries").insert(record);

if (error) {
setMsg("entryMsg", "Could not save: " + error.message, "error");
return;
}

setMsg("entryMsg", "Check-in saved.", "success");

$("symptoms").value = "";
$("medications").value = "";
$("notes").value = "";

await fetchEntries();
});

$("refreshBtn").onclick = fetchEntries;

$("exportBtn").onclick = () => {
if (!currentEntries.length) {
setMsg("entryMsg", "There are no check-ins to export yet.");
return;
}

const payload = {
exported_at: new Date().toISOString(),
profile: {
age: currentProfile.age,
gender: currentProfile.gender,
gender_other: currentProfile.gender_other,
conditions: currentProfile.conditions
},
entries: currentEntries
};

const blob = new Blob(
[JSON.stringify(payload, null, 2)],
{ type: "application/json" }
);

const url = URL.createObjectURL(blob);
const a = document.createElement("a");

a.href = url;
a.download = "hearwell-export.json";
a.click();

URL.revokeObjectURL(url);
};

$("deleteAccountBtn").onclick = () => {
$("confirmModal").classList.remove("hidden");
$("deleteMsg").textContent = "";
};

$("cancelDelete").onclick = () => closeModal("confirmModal");

$("confirmDelete").onclick = async () => {
if (!db || !currentUser) return;

$("confirmDelete").disabled = true;
setMsg("deleteMsg", "Requesting deletion…");

const p = await db.from("profiles")
.delete()
.eq("id", currentUser.id);

const e = await db.from("entries")
.delete()
.eq("user_id", currentUser.id);

if (p.error || e.error) {
setMsg(
"deleteMsg",
"Data deletion failed. Do not assume your records were deleted. Please contact the app operator. " +
(p.error?.message || e.error?.message),
"error"
);

$("confirmDelete").disabled = false;
return;
}

setMsg(
"deleteMsg",
"Your tracker records were deleted. For security, account deletion must be completed through a trusted server-side process or the Supabase account management flow. Please contact the app operator.",
"success"
);

$("confirmDelete").disabled = false;
};

async function handleSignup(ev) {
ev.preventDefault();
setMsg("signupMsg", "");

if (!db) {
setMsg("signupMsg", "Supabase is not configured. Add your project URL and publishable/anon key in first.js.", "error");
return;
}

if (!$("privacyConsent").checked || !$("termsConsent").checked) {
setMsg("signupMsg", "Please read and accept both policy checkboxes.", "error");
return;
}

const age = Number($("signupAge").value);

if (age < 13 || age > 120) {
setMsg("signupMsg", "Please enter a valid age.", "error");
return;
}

const conditions = allConditions();
const email = $("signupEmail").value.trim();
const password = $("signupPassword").value;

const { data, error } = await db.auth.signUp({ email, password });

if (error) {
setMsg("signupMsg", error.message, "error");
return;
}

if (!data.user) {
setMsg("signupMsg", "Signup did not return a user. Try again.", "error");
return;
}

const profile = {
id: data.user.id,
age,
gender: $("signupGender").value || null,
gender_other: $("genderOther").value.trim() || null,
conditions
};

const { error: profileError } = await db.from("profiles").upsert(profile);

if (profileError) {
setMsg("signupMsg", "Account was created, but profile setup failed: " + profileError.message + " Contact the app operator before continuing.", "error");
return;
}

if (data.session) {
currentUser = data.user;
await initializeDashboard();
setMsg("signupMsg", "Account created.", "success");
} else {
setMsg("signupMsg", "Account created. Check your email to confirm your account, then log in.", "success");
}
}

$("signupForm").addEventListener("submit", handleSignup);

$("loginForm").addEventListener("submit", async ev => {
ev.preventDefault();
setMsg("loginMsg", "");

if (!db) {
setMsg("loginMsg", "Supabase is not configured. Add your project URL and key in first.js.", "error");
return;
}

const { data, error } = await db.auth.signInWithPassword({
email: $("loginEmail").value.trim(),
password: $("loginPassword").value
});

if (error) {
setMsg("loginMsg", error.message, "error");
return;
}

currentUser = data.user;
await initializeDashboard();
});

async function initializeDashboard() {
activeView(true);
$("connectionStatus").textContent = "Connected";
await fetchProfile();
await fetchEntries();
}

$("logoutBtn").onclick = async () => {
if (db) await db.auth.signOut();

currentUser = null;
currentProfile = null;
currentEntries = [];

activeView(false);
$("connectionStatus").textContent = "Not signed in";
};

if (db) {
db.auth.onAuthStateChange((_event, session) => {
if (session?.user) {
currentUser = session.user;
initializeDashboard();
} else if (!currentUser) {
activeView(false);
}
});

db.auth.getSession().then(({ data }) => {
if (data.session?.user) {
currentUser = data.session.user;
initializeDashboard();
} else {
activeView(false);
}
});
} else {
$("connectionStatus").textContent = "Demo setup needed";
setMsg("loginMsg", "Add Supabase credentials in first.js to enable sign-in.");
}
