// --- Templates: define fields and defaults ---
const DATA_TEMPLATES = {
  student: {
    label: "Student",
    fields: {
      name: { label: "Name", on: true },
      roll_no: { label: "Roll Number", on: true },
      branch: { label: "Branch", on: true },
      year: { label: "Year/Sem", on: true },
      marks: { label: "Marks", on: true },
      email: { label: "Email", on: false },
      phone: { label: "Phone", on: false },
      address: { label: "Address", on: false },
    },
  },
  user: {
    label: "User",
    fields: {
      name: { label: "Full Name", on: true },
      username: { label: "Username", on: true },
      email: { label: "Email", on: true },
      country: { label: "Country", on: true },
      bio: { label: "Profile Bio", on: false },
    },
  },
  product: {
    label: "Product",
    fields: {
      title: { label: "Product Title", on: true },
      category: { label: "Category", on: true },
      price: { label: "Price", on: true },
      stock: { label: "Stock", on: true },
      rating: { label: "Rating", on: false },
      description: { label: "Short Description", on: false },
    },
  },
  message: {
    label: "Message",
    fields: {
      user: { label: "Username", on: true },
      text: { label: "Message Text", on: true },
      timestamp: { label: "Timestamp", on: true },
    },
  },
};

// --- Helpers: random generators (simple, beginner-friendly) ---
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sample = (arr) => arr[randInt(0, arr.length - 1)];

const NAMES = [
  "Aarav",
  "Riya",
  "Rahul",
  "Priya",
  "Aditi",
  "Sahil",
  "Neha",
  "Karan",
  "Isha",
  "Rohan",
];
const SURNAMES = [
  "Shah",
  "Patel",
  "Kumar",
  "More",
  "Desai",
  "Singh",
  "Nair",
  "Joshi",
];
const BRANCHES = ["CSE", "IT", "ETC", "MECH", "CIVIL"];
const COUNTRIES = ["India", "USA", "UK", "Canada", "Australia"];
const CATEGORIES = ["Clothing", "Electronics", "Books", "Home", "Toys"];
const SAMPLE_PHRASES = [
  "Loves coding",
  "Enthusiastic learner",
  "Open to collaborations",
  "Enjoys coffee and debugging",
];

// value generators
function genName() {
  return sample(NAMES) + " " + sample(SURNAMES);
}
function genEmail(name) {
  return (
    name.toLowerCase().replace(/\s+/g, ".") +
    "@" +
    sample(["example.com", "mail.com", "devmail.io"])
  );
}
function genPhone() {
  return "+91" + ("" + randInt(600000000, 999999999));
}
function genRoll() {
  return "CSE" + randInt(1, 999).toString().padStart(3, "0");
}
function genBranch() {
  return sample(BRANCHES);
}
function genMarks() {
  return randInt(30, 100);
}
function genPrice() {
  return (randInt(100, 10000) / 100).toFixed(2);
}
function genStock() {
  return randInt(0, 500);
}
function genRating() {
  return (Math.random() * 4 + 1).toFixed(1);
}
function genTimestamp() {
  return new Date(
    Date.now() - randInt(0, 1000 * 60 * 60 * 24 * 30)
  ).toISOString();
}
function genUsername() {
  return "user" + randInt(100, 999);
}
function genTitle() {
  return (
    sample([
      "Super Gadget",
      "Comfy Shirt",
      "Learning JS Book",
      "Stylish Lamp",
      "Toy Robot",
    ]) +
    " " +
    randInt(1, 999)
  );
}

// --- UI elements ---
const datasetSelect = document.getElementById("dataset-select");
const formatSelect = document.getElementById("format-select");
const countInput = document.getElementById("count-input");
const fieldsSection = document.getElementById("fields-section");
const generateBtn = document.getElementById("generate-btn");
const copyBtn = document.getElementById("copy-btn");
const downloadBtn = document.getElementById("download-btn");
const outputBox = document.getElementById("output-box");
const selectAllBtn = document.getElementById("select-all");
const deselectAllBtn = document.getElementById("deselect-all");

// --- State ---
let currentTemplateKey = datasetSelect.value;
let fieldState = {}; // will hold booleans for each field

// --- Persistence keys ---
const LS_KEY = "quick_dummy_prefs_v1";

// --- Initialize ---
function init() {
  // load saved prefs if any
  const saved = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  // set dataset from saved or default
  if (saved.dataset) datasetSelect.value = saved.dataset;
  currentTemplateKey = datasetSelect.value;
  renderFieldToggles();
  // apply saved field states (if present)
  if (saved.fieldState && saved.fieldState[currentTemplateKey]) {
    fieldState = { ...getTemplateFields(currentTemplateKey) };
    Object.keys(saved.fieldState[currentTemplateKey]).forEach((k) => {
      if (fieldState[k] !== undefined)
        fieldState[k] = saved.fieldState[currentTemplateKey][k];
    });
    updateTogglesFromState();
  }
}

// get field definition object for dataset key
function getTemplateFields(key) {
  const tpl = DATA_TEMPLATES[key];
  const map = {};
  Object.keys(tpl.fields).forEach((k) => (map[k] = tpl.fields[k].on));
  return map;
}

// render toggles
function renderFieldToggles() {
  currentTemplateKey = datasetSelect.value;
  const tpl = DATA_TEMPLATES[currentTemplateKey];
  fieldsSection.innerHTML = "";
  // title
  const title = document.createElement("div");
  title.style.marginBottom = "6px";
  title.innerHTML = `<strong>${tpl.label} Fields</strong>`;
  fieldsSection.appendChild(title);

  // initialize state (use saved if exists)
  const saved = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  fieldState = getTemplateFields(currentTemplateKey);
  if (saved.fieldState && saved.fieldState[currentTemplateKey]) {
    Object.keys(saved.fieldState[currentTemplateKey]).forEach((k) => {
      if (fieldState[k] !== undefined)
        fieldState[k] = saved.fieldState[currentTemplateKey][k];
    });
  }

  Object.keys(tpl.fields).forEach((key) => {
    const item = document.createElement("div");
    item.className = "field-row";
    item.innerHTML = `
      <div class="field-label">
        <span>${tpl.fields[key].label}</span>
        <small>${key}</small>
      </div>
      <div class="toggle" role="switch" data-key="${key}" data-on="${fieldState[key]}">
        <div class="knob"></div>
      </div>
    `;
    fieldsSection.appendChild(item);
  });

  // attach listeners to toggles
  Array.from(fieldsSection.querySelectorAll(".toggle")).forEach((t) => {
    t.addEventListener("click", () => {
      const k = t.getAttribute("data-key");
      const on = t.getAttribute("data-on") === "true";
      t.setAttribute("data-on", (!on).toString());
      fieldState[k] = !on;
      persistPrefs();
    });
  });
}

// update DOM toggles from fieldState (used after loading)
function updateTogglesFromState() {
  Array.from(fieldsSection.querySelectorAll(".toggle")).forEach((t) => {
    const k = t.getAttribute("data-key");
    t.setAttribute("data-on", (fieldState[k] === true).toString());
  });
}

// persist preferences (dataset + fieldState)
function persistPrefs() {
  const allSaved = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  allSaved.dataset = currentTemplateKey;
  allSaved.fieldState = allSaved.fieldState || {};
  allSaved.fieldState[currentTemplateKey] = fieldState;
  localStorage.setItem(LS_KEY, JSON.stringify(allSaved));
}

// select/deselect all handlers
selectAllBtn.addEventListener("click", () => {
  Object.keys(fieldState).forEach((k) => (fieldState[k] = true));
  updateTogglesFromState();
  persistPrefs();
});
deselectAllBtn.addEventListener("click", () => {
  Object.keys(fieldState).forEach((k) => (fieldState[k] = false));
  updateTogglesFromState();
  persistPrefs();
});

// dataset changed
datasetSelect.addEventListener("change", () => {
  renderFieldToggles();
  persistPrefs();
});

// --- Generators: create one record for selected dataset ---
function makeRecord(datasetKey) {
  const fs = fieldState;
  if (datasetKey === "student") {
    const name = genName();
    const obj = {
      ...(fs.name ? { name } : {}),
      ...(fs.roll_no ? { roll_no: genRoll() } : {}),
      ...(fs.branch ? { branch: genBranch() } : {}),
      ...(fs.year ? { year: `Y${randInt(1, 4)}` } : {}),
      ...(fs.marks ? { marks: genMarks() } : {}),
      ...(fs.email ? { email: genEmail(name) } : {}),
      ...(fs.phone ? { phone: genPhone() } : {}),
      ...(fs.address
        ? { address: `${randInt(1, 999)} Example St, ${sample(COUNTRIES)}` }
        : {}),
    };
    return obj;
  } else if (datasetKey === "user") {
    const name = genName();
    return {
      ...(fs.name ? { name } : {}),
      ...(fs.username ? { username: genUsername() } : {}),
      ...(fs.email ? { email: genEmail(name) } : {}),
      ...(fs.country ? { country: sample(COUNTRIES) } : {}),
      ...(fs.bio ? { bio: sample(SAMPLE_PHRASES) } : {}),
    };
  } else if (datasetKey === "product") {
    return {
      ...(fs.title ? { title: genTitle() } : {}),
      ...(fs.category ? { category: sample(CATEGORIES) } : {}),
      ...(fs.price ? { price: Number(genPrice()) } : {}),
      ...(fs.stock ? { stock: genStock() } : {}),
      ...(fs.rating ? { rating: Number(genRating()) } : {}),
      ...(fs.description ? { description: sample(SAMPLE_PHRASES) } : {}),
    };
  } else if (datasetKey === "message") {
    return {
      ...(fs.user ? { user: genUsername() } : {}),
      ...(fs.text
        ? { text: sample(["Hi!", "How are you?", "Let's code!", "Nice work"]) }
        : {}),
      ...(fs.timestamp ? { timestamp: genTimestamp() } : {}),
    };
  }
  return {};
}

// --- Formatters ---
function toJSON(arr) {
  return JSON.stringify(arr, null, 2);
}

function toCSV(arr) {
  if (!arr.length) return "";
  const keys = Object.keys(arr[0]);
  const lines = [keys.join(",")];
  arr.forEach((obj) => {
    const row = keys
      .map((k) => {
        let v = obj[k];
        if (v === undefined || v === null) return "";
        v = String(v).replace(/"/g, '""');
        if (v.includes(",") || v.includes('"') || v.includes("\n"))
          v = `"${v}"`;
        return v;
      })
      .join(",");
    lines.push(row);
  });
  return lines.join("\n");
}

function toSQL(arr, table = "dummy_table") {
  if (!arr.length) return "";
  return arr
    .map((obj) => {
      const cols = Object.keys(obj)
        .map((c) => `\`${c}\``)
        .join(", ");
      const vals = Object.values(obj)
        .map((v) => {
          if (v === null || v === undefined) return "NULL";
          if (typeof v === "number") return v;
          return `'${String(v).replace(/'/g, "''")}'`;
        })
        .join(", ");
      return `INSERT INTO ${table} (${cols}) VALUES (${vals});`;
    })
    .join("\n");
}

function toPlainText(arr) {
  return arr.map(JSON.stringify).join("\n");
}

// --- Main generate handler ---
generateBtn.addEventListener("click", () => {
  const key = datasetSelect.value;
  const count = Math.min(500, Math.max(1, parseInt(countInput.value) || 1));
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(makeRecord(key));
  }
  // choose format
  let out = "";
  const fmt = formatSelect.value;
  if (fmt === "json") out = toJSON(result);
  else if (fmt === "csv") out = toCSV(result);
  else if (fmt === "sql") out = toSQL(result, key + "_table");
  else out = toPlainText(result);

  outputBox.textContent = out;
  persistPrefs();
});

// copy to clipboard
copyBtn.addEventListener("click", async () => {
  const text = outputBox.textContent;
  if (!text) return alert("Generate data first.");
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
  } catch (e) {
    alert("Copy failed: " + e.message);
  }
});

// download file
downloadBtn.addEventListener("click", () => {
  const text = outputBox.textContent;
  if (!text) return alert("Generate data first.");
  const fmt = formatSelect.value;
  const ext = fmt === "json" ? "json" : fmt === "csv" ? "csv" : "txt";
  const name = `${datasetSelect.value}_${Date.now()}.${ext}`;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
});

// init on page load
init();