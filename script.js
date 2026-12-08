const PHONE = "917330734404";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const compactViewport = matchMedia("(max-width: 700px)");

// Sections fade in as you scroll
document.documentElement.classList.add("js");
const watcher = new IntersectionObserver(entries =>
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("show"); }));
document.querySelectorAll(".reveal").forEach(s => watcher.observe(s));

// Open product photos in an accessible dialog
const photoViewer = document.getElementById("photoViewer");
const enlargedPhoto = photoViewer.querySelector("img");
document.querySelectorAll(".fav .photo img, .card .photo img").forEach(image => {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", "Open larger photo: " + image.alt);
  const openViewer = () => {
    enlargedPhoto.src = image.src;
    enlargedPhoto.alt = image.alt;
    photoViewer.showModal();
  };
  image.addEventListener("click", openViewer);
  image.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openViewer();
    }
  });
});
photoViewer.querySelector(".photo-viewer-close").addEventListener("click", () => photoViewer.close());
photoViewer.addEventListener("click", event => {
  if (event.target === photoViewer) photoViewer.close();
});

// ===== Design yours, with an idea generator =====
const form = document.getElementById("form");

// Edit this list to match what Ash can really make
const ideas = [
  "a rose that never wilts 🌹",
  "a sunflower bouquet 🌻",
  "a baby dinosaur keychain 🦕",
  "a tiny turtle keychain 🐢",
  "an octopus plushie 🐙",
  "a strawberry bag charm 🍓",
  "a bee keychain 🐝",
  "a heart bookmark 💗",
  "a daisy hair tie 🌼",
  "a mushroom pouch 🍄"
]; // photos: idea1.jpg to idea10.jpg, in this same order
form.insertAdjacentHTML("beforebegin", `<div class="ideas">
  <h3>Need an idea for your crochet?</h3>
  <img id="ideaPhoto" alt="" hidden>
  <p id="idea" aria-live="polite">🧶</p>
  <button type="button" class="btn" id="spin">Yes, give me one</button>
  <button type="button" class="btn" id="use" hidden>Use this idea</button>
</div>`);
const idea = document.getElementById("idea");
const spin = document.getElementById("spin");
const use = document.getElementById("use");
let current = "";

// Show a photo only if its file exists
const ideaPhoto = document.getElementById("ideaPhoto");
ideaPhoto.addEventListener("load", () => ideaPhoto.hidden = false);
ideaPhoto.addEventListener("error", () => ideaPhoto.hidden = true);
function showPhoto() {
  ideaPhoto.hidden = true;
  ideaPhoto.alt = current;
  ideaPhoto.src = "idea" + (ideas.indexOf(current) + 1) + ".jpg";
}

spin.addEventListener("click", () => {
  spin.disabled = true;
  use.hidden = true;
  ideaPhoto.hidden = true;
  let turns = 0;
  const timer = setInterval(() => {
    // never show the same idea twice in a row
    const others = ideas.filter(i => i !== current);
    current = others[Math.floor(Math.random() * others.length)];
    idea.textContent = "How about " + current + "?";
    if (++turns === (reducedMotion ? 1 : 10)) {
      clearInterval(timer);
      showPhoto();
      spin.disabled = false;
      spin.textContent = "Another one";
      use.hidden = false;
    }
  }, 90);
});
use.addEventListener("click", () => {
  const box = document.getElementById("item");
  box.value = current;
  box.focus();
});

// Reference photos: shown as previews on this device only
const sendButton = form.querySelector(".btn");
sendButton.insertAdjacentHTML("beforebegin", `<label class="upload">Reference photos (optional)
  <input type="file" id="refs" accept="image/*" multiple></label>
  <div id="previews"></div>
  <p id="note" hidden>Important: after WhatsApp opens, attach these photos in the chat. They are not sent automatically.</p>`);
const refs = document.getElementById("refs");
refs.addEventListener("change", () => {
  const previews = document.getElementById("previews");
  previews.textContent = "";
  [...refs.files].forEach(file => {
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = file.name;
    previews.appendChild(img);
  });
  document.getElementById("note").hidden = refs.files.length === 0;
});

// Send the request to WhatsApp
form.addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const item = document.getElementById("item").value;
  let text = `Hi Ash, I am ${name}. I would like: ${item}.`;
  if (refs.files.length) text += `\nI will attach ${refs.files.length} reference photo(s) in this chat.`;
  window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank");
});

const hero = document.getElementById("home");

// ===== Crochet designs drawn stitch by stitch =====
// One piece of yarn: shadow, body, twisted fibres
const yarn = (d, c, w) =>
  `<path d="${d}" stroke="rgba(26,29,70,.55)" stroke-width="${w + 1.2}" transform="translate(.5 .9)"/>` +
  `<path d="${d}" stroke="${c}" stroke-width="${w}"/>` +
  `<path d="${d}" stroke="rgba(244,240,235,.5)" stroke-width="${w * .65}" stroke-dasharray=".5 2.1"/>`;
const piece = body => `<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round">${body}</svg>`;
const at = (r, deg) => [50 + r * Math.cos(deg * Math.PI / 180), 50 + r * Math.sin(deg * Math.PI / 180)].map(v => v.toFixed(1)).join(" ");
// A ring of stitches
const ring = (r, n, len, c, w) => Array.from({length: n}, (_, i) => {
  const t = i * 360 / n;
  return yarn(`M${at(r, t)} Q${at(r + len * .7, t - 120 / n)} ${at(r + len, t + 60 / n)}`, c, w);
}).join("");

const flower = n => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const t = i * 360 / n;
    const [x, y] = at(30, t).split(" ");
    s += `<circle cx="${x}" cy="${y}" r="${n > 6 ? 15 : 18}" fill="#1A1D46"/>`;
    for (let k = -3; k <= 3; k++) s += yarn(`M${at(17, t + k * 3)} L${at(n > 6 ? 41 : 44, t + k * 33 / n)}`, "#D5B0B0", 3);
    s += yarn(`M${at(38, t - 150 / n)} C${at(52, t - 110 / n)} ${at(52, t + 110 / n)} ${at(38, t + 150 / n)}`, "#3B3B5E", 3.4);
  }
  return piece(s + ring(11, 16, 9, "#D5B0B0", 3) + ring(3, 9, 7, "#3B3B5E", 3));
};

const granny = piece(`<rect x="5" y="5" width="90" height="90" rx="9" fill="#1A1D46"/>` +
  ["#F4F0EB", "#D5B0B0", "#3B3B5E", "#D5B0B0", "#3B3B5E"].map((c, level) => {
    const half = 42 - level * 9;
    let s = "";
    for (let p = -half; p <= half; p += 9) {
      [[50 + p, 50 - half, 0], [50 + p, 50 + half, 180], [50 - half, 50 + p, 270], [50 + half, 50 + p, 90]].forEach(([x, y, turn]) => {
        s += `<g transform="translate(${x} ${y}) rotate(${turn})">` +
          [-2.6, 0, 2.6].map(dx => yarn(`M0 3 L${dx} -3`, c, 2.6)).join("") + `</g>`;
      });
    }
    return s;
  }).join(""));

let wraps = "";
[20, 75, 130].forEach((turn, i) => {
  for (let y = -40; y <= 40; y += 6)
    wraps += `<g transform="rotate(${turn} 50 50)">${yarn(`M4 ${50 + y + i * 2} Q50 ${34 + y} 96 ${50 + y}`, i % 2 ? "#D5B0B0" : "#F4F0EB", 3.6)}</g>`;
});
const ball = piece(`<defs><clipPath id="round"><circle cx="50" cy="50" r="44"/></clipPath>
  <radialGradient id="shade" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#F4F0EB" stop-opacity=".3"/><stop offset=".6" stop-color="#1A1D46" stop-opacity="0"/><stop offset="1" stop-color="#1A1D46" stop-opacity=".65"/></radialGradient></defs>
  <g clip-path="url(#round)"><circle cx="50" cy="50" r="44" fill="#3B3B5E"/>${wraps}</g><circle cx="50" cy="50" r="45" fill="url(#shade)"/>`);

const hook = piece(`<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B3B5E"/><stop offset=".5" stop-color="#F4F0EB"/><stop offset="1" stop-color="#3B3B5E"/></linearGradient></defs>
  <path d="M42 58L83 17q8-7 9 0q0 4-5 4" stroke="url(#metal)" stroke-width="4.5"/>
  <path d="M10 90L45 55" stroke="#1A1D46" stroke-width="12"/><path d="M10 89L44 55" stroke="#D5B0B0" stroke-width="9"/><path d="M11 85L41 55" stroke="#F4F0EB" stroke-width="2" opacity=".7"/>`);

let knit = "";
for (let y = 14; y < 92; y += 8)
  for (let x = 6; x < 96; x += 9) knit += yarn(`M${x} ${y} l4 6 l4 -6`, "#D5B0B0", 3.4);
const heart = piece(`<defs><clipPath id="love"><path d="M50 92C-18 48 14-2 50 28C86-2 118 48 50 92Z"/></clipPath></defs><g clip-path="url(#love)"><rect width="100" height="100" fill="#1A1D46"/>${knit}</g>`);

// [design, left %, top %, size px, delay s]
[
  [flower(8), 4, 6, 150, 0.3],
  [flower(6), 84, 12, 80, 0.6],
  [granny, 3, 78, 130, 0.9],
  [hook, 82, 38, 140, 1.2],
  [ball, 76, 80, 140, 1.5],
  [heart, 20, 40, 55, 1.8]
].forEach(([art, left, top, size, delay]) => {
  const d = document.createElement("div");
  d.className = "deco";
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = art;
  d.style.cssText = `left:${left}%;top:${top}%;--w:${size}px;--d:${delay}s`;
  hero.appendChild(d);
});

// ===== Loose threads that sway when you scroll =====
const layers = n => ["base", "body", "twist"].map(k => `<path class="${k} t${n}" vector-effect="non-scaling-stroke"/>`).join("");
hero.insertAdjacentHTML("afterbegin", `<svg class="loose" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${layers(0)}${layers(1)}</svg>`);

// Threads swirl on their own. A wave travels down each one;
// the top end stays still and the swing grows towards the loose end.
function strand(points, time, phase) {
  const swayScale = compactViewport.matches ? 0.35 : 1;
  const p = points.map(([x, y], i) => {
    const loose = i / (points.length - 1);
    return [x + Math.sin(time * 1.3 - i * .9 + phase) * 6 * loose * swayScale,
            y + Math.cos(time * .9 - i * .7 + phase) * 2.5 * loose * swayScale];
  });
  // smooth curve through the points
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}
const shapesOfThread = [
  [[10, 18], [15, 32], [9, 46], [12, 60], [22, 72], [28, 82], [18, 94], [16, 106]],
  [[88, 50], [86, 60], [90, 68], [87, 78], [80, 86], [72, 92], [74, 98], [76, 106]]
];
function swirl(ms) {
  shapesOfThread.forEach((points, n) => {
    const d = strand(points, ms / 1000, n * 2);
    hero.querySelectorAll(".t" + n).forEach(p => p.setAttribute("d", d));
  });
  if (!reducedMotion) requestAnimationFrame(swirl);
}
swirl(0);

// ===== Small flowers and hearts floating in the free space =====
const small = [flower(6), heart];
for (let i = 0; i < 14; i++) {
  const f = document.createElement("span");
  f.className = "floaty";
  f.setAttribute("aria-hidden", "true");
  f.innerHTML = small[i % 2];
  f.style.left = (i * 7 + 2) + "%";
  f.style.width = (16 + Math.random() * 22) + "px";
  f.style.animationDuration = (10 + Math.random() * 8) + "s";
  f.style.animationDelay = (-Math.random() * 16) + "s";
  hero.appendChild(f);
}

// ===== My order list =====
const list = new Map(); // card -> quantity
const tray = document.createElement("div");
tray.className = "tray";
tray.hidden = true;
document.body.appendChild(tray);

const nameOf = card => card.querySelector("h3").textContent;
const priceOf = card => card.querySelector("p").textContent;

// A link to what the customer saw: the photo if there is one, else that card on the site
function linkTo(card) {
  const photo = card.querySelector("img");
  const url = photo ? photo.src : location.href.split("#")[0].replace("index.html", "") + "#" + card.id;
  return url.startsWith("http") ? url : ""; // files on your laptop can't be shared
}

function make(tag, text, onClick) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (onClick) { el.type = "button"; el.addEventListener("click", onClick); }
  return el;
}

function change(card, by) {
  const qty = (list.get(card) || 0) + by;
  if (qty > 0) list.set(card, qty); else list.delete(card);
  showList();
}

function showList() {
  tray.textContent = "";
  tray.hidden = list.size === 0;
  list.forEach((qty, card) => {
    const row = make("div", "");
    row.append(make("span", `${nameOf(card)} × ${qty}`),
      make("button", "−", () => change(card, -1)),
      make("button", "+", () => change(card, 1)));
    tray.appendChild(row);
  });
  const send = make("button", "Send order on WhatsApp", sendList);
  send.className = "btn";
  tray.appendChild(send);
}

function sendList() {
  const lines = [...list].map(([card, qty], i) => {
    const link = linkTo(card);
    return `${i + 1}. ${nameOf(card)} × ${qty} (${priceOf(card)} each)` + (link ? `\n${link}` : "");
  });
  const text = "Hi Ash, I would like to order:\n" + lines.join("\n");
  window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank");
}

document.querySelectorAll(".fav, .card").forEach((card, i) => {
  card.id = "design-" + (i + 1);
  const add = make("button", "Add", () => change(card, 1));
  add.className = "btn";
  card.appendChild(add);
});

// When Ash opens a design link, jump to that card and outline it
const seen = location.hash.startsWith("#design-") && document.querySelector(location.hash);
if (seen) {
  seen.classList.add("picked");
  setTimeout(() => seen.scrollIntoView({ block: "center" }), 300);
}

// ===== How it's made: sits between Most popular and Collection =====
const steps = [
  [heart, "Share your idea", "Pick a design or show a reference photo."],
  [flower(6), "Confirm on WhatsApp", "Agree on price, colours and time."],
  [hook, "Ash crochets it", "Made for you, loop by loop."],
  [ball, "Collect your order", "Your piece is handed to you at your respective delivery location."]
];
const how = document.createElement("section");
how.id = "how";
how.className = "reveal";
how.innerHTML = "<h2>How it's made</h2><ol class='steps'>" + steps.map(([art, title, words], i) =>
  `<li><div class="art" aria-hidden="true">${art}</div><h3>${i + 1}. ${title}</h3><p>${words}</p></li>`).join("") + "</ol>";
document.getElementById("collection").before(how);
watcher.observe(how);
