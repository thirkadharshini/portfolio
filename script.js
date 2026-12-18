// script.js - Week 3: Add JavaScript | Thirkadharshini S
"use strict";

/* ---------- Feature 1: dark / light mode button ---------- */
const root = document.documentElement;
const themeButton = document.getElementById("themeToggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeButton.textContent = isDark ? "☀️" : "🌙";
  themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeButton.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
  const newTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  try { localStorage.setItem("theme", newTheme); } catch (error) { /* storage blocked: ignore */ }
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem("theme") || "light"; } catch (error) { /* ignore */ }
applyTheme(savedTheme);
themeButton.addEventListener("click", toggleTheme);

/* ---------- Feature 2: contact form check ---------- */
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function checkEmail(value) {
  const email = value.trim();
  if (email === "") return "Please enter your email address.";
  if (!emailPattern.test(email)) return "Please enter a valid email, like name@example.com.";
  return "";
}
function checkNotEmpty(label) {
  return (value) => (value.trim() === "" ? "Please enter your " + label + "." : "");
}

const fields = [
  { input: document.getElementById("name"), check: checkNotEmpty("name") },
  { input: document.getElementById("email"), check: checkEmail },
  { input: document.getElementById("message"), check: checkNotEmpty("message") },
];

function showError(input, message) {
  document.getElementById(input.id + "Error").textContent = message;
  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
}

form.addEventListener("submit", function (event) {
  event.preventDefault();                       // stop the page from reloading
  formStatus.textContent = "";
  let firstBad = null;
  fields.forEach(function (field) {
    const message = field.check(field.input.value);
    showError(field.input, message);
    if (message && !firstBad) firstBad = field.input;
  });
  if (firstBad) { firstBad.focus(); return; }   // errors found: stop here
  formStatus.textContent = "Thank you! Your message looks good. (This demo form does not send emails yet.)";
  form.reset();
});

fields.forEach(function (field) {               // clear the error as soon as the user fixes it
  field.input.addEventListener("input", function () {
    if (field.input.classList.contains("invalid")) showError(field.input, field.check(field.input.value));
  });
});

/* ---------- Feature 3: back-to-top button ---------- */
const topButton = document.getElementById("backToTop");

function updateTopButton() {
  topButton.classList.toggle("show", window.scrollY > 300);   // show after 300px of scrolling
}
window.addEventListener("scroll", updateTopButton);
topButton.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
updateTopButton();

/* ---------- Extra: roaming dots-and-lines background ---------- */
const canvas = document.getElementById("network");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const colours = { light: ["37,99,235", "124,58,237", "219,39,119", "245,158,11"],
                  dark: ["96,165,250", "167,139,250", "244,114,182", "251,191,36"] };
let dots = [];
let mouse = { x: -1000, y: -1000 };
let lastWidth = 0;

function setupCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (window.innerWidth === lastWidth && dots.length) return;     // phone address bar: keep the dots
  lastWidth = window.innerWidth;
  const count = Math.min(70, Math.round((window.innerWidth * window.innerHeight) / 20000));
  dots = [];
  for (let i = 0; i < count; i++) {
    dots.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6,
                r: 1.5 + Math.random() * 2, c: Math.floor(Math.random() * 4) });
  }
}

function drawNetwork() {
  const palette = root.getAttribute("data-theme") === "dark" ? colours.dark : colours.light;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  dots.forEach(function (d, i) {
    if (!reduceMotion) { d.x += d.vx; d.y += d.vy; }
    if (d.x < 0 || d.x > window.innerWidth) d.vx *= -1;           // bounce off the edges
    if (d.y < 0 || d.y > window.innerHeight) d.vy *= -1;
    ctx.fillStyle = "rgba(" + palette[d.c] + ",0.7)";
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    for (let j = i + 1; j < dots.length; j++) {                    // join dots that are close
      const gap = Math.hypot(d.x - dots[j].x, d.y - dots[j].y);
      if (gap < 130) {
        ctx.strokeStyle = "rgba(" + palette[d.c] + "," + 0.38 * (1 - gap / 130) + ")";
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke();
      }
    }
    const gapMouse = Math.hypot(d.x - mouse.x, d.y - mouse.y);     // dots near the mouse join it
    if (gapMouse < 160) {
      ctx.strokeStyle = "rgba(" + palette[d.c] + "," + 0.45 * (1 - gapMouse / 160) + ")";
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    }
  });
  if (!reduceMotion) requestAnimationFrame(drawNetwork);
}

window.addEventListener("resize", setupCanvas);
window.addEventListener("mousemove", function (event) { mouse.x = event.clientX; mouse.y = event.clientY; });
setupCanvas();
drawNetwork();
