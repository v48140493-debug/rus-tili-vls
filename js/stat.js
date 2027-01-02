// Statistika: kirdi, ochdi (birinchi tugma), lid (forma), thankyou, tugma. Telefon raqam bu yerga yuborilmaydi
const STAT_URL = "https://script.google.com/macros/s/AKfycbz6cWgbBbxSbXjF5p40QhzYnox81bfdKPE3kKw3Y-CLxcqpAWJpnKc759p3MzTAEiCe/exec";
const STAT_SAYT = "oq";

// Odam qayerdan kelgani: avval reklama havolasidagi utm_source, keyin ilova yoki oldingi sahifa
const statManba = () => {
  const q = new URLSearchParams(location.search);
  const utm = (q.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 24);
  if (utm) return { ig: "instagram", fb: "facebook", tg: "telegram", yt: "youtube" }[utm] || utm;
  let oldingi = "";
  try { oldingi = new URL(document.referrer).hostname; } catch { /* oldingi sahifa yo'q */ }
  const belgi = navigator.userAgent + " " + (oldingi === location.hostname ? "" : oldingi);
  const topildi = [["instagram", /instagram/i], ["facebook", /FBAN|FBAV|facebook|fb\.com/i], ["telegram", /telegram|t\.me/i], ["youtube", /youtube|youtu\.be/i], ["tiktok", /tiktok|musical_ly/i], ["google", /(^|\s|\.)google\./i]].find((x) => x[1].test(belgi));
  return topildi ? topildi[0] : q.has("fbclid") ? "facebook" : "";
};
const statQurilma = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iphone" : /Android/.test(navigator.userAgent) ? "android" : "kompyuter";

window.stat = (hodisa) => {
  // PageSpeed va shunga o'xshash tekshiruvchilar odam bo'lib sanalmasin: ular telefon yoki Mac nomidan kiradi, lekin aslida Linux
  const soxta = /x86_64/.test(navigator.platform) && !/X11|CrOS/.test(navigator.userAgent);
  if (soxta || navigator.webdriver || /bot|crawl|spider|lighthouse|headless|preview/i.test(navigator.userAgent)) return;
  try {
    // Bir odam bir kunda har bir hodisa uchun bir marta yuboriladi
    const bugun = new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);
    if (localStorage.getItem("st_" + hodisa) === bugun) return;
    let odam = localStorage.getItem("st_odam");
    if (!odam) {
      odam = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("st_odam", odam);
    }
    localStorage.setItem("st_" + hodisa, bugun);
    const manba = localStorage.getItem("st_manba") || "togridan";
    fetch(STAT_URL, {
      method: "POST", mode: "no-cors", credentials: "omit", keepalive: true,
      body: JSON.stringify({ sayt: STAT_SAYT, hodisa, odam, manba, qurilma: statQurilma }),
    }).catch(() => localStorage.removeItem("st_" + hodisa));
  } catch { /* brauzer xotirani yopgan bo'lsa, sanalmaydi */ }
};

const statTugma = document.getElementById("telegram");
if (statTugma) {
  window.stat("thankyou");
  statTugma.addEventListener("click", () => window.stat("tugma"));
} else {
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => window.stat("ochdi")));
  // Manba kuniga bir marta, birinchi kirishda aniqlanadi: lid va tugma ham shunga yoziladi
  try {
    const bugun = new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);
    const manba = localStorage.getItem("st_kirdi") === bugun ? "" : statManba();
    if (manba) localStorage.setItem("st_manba", manba);
  } catch { /* brauzer xotirani yopgan */ }
  // Sahifa ochilishiga xalaqit bermaslik uchun yuklanib bo'lgach yuboriladi
  const kirdi = () => window.stat("kirdi");
  window.addEventListener("load", () => setTimeout(kirdi, 500));
  window.addEventListener("pagehide", kirdi);
}

// Microsoft Clarity: saytdagi harakatlar yozuvi va issiqlik xaritasi
const CLARITY_ID = "102lzue2043";
window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
// Reklama cookie'lari o'chiq, telefon raqam yozuvda yashirin
window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
document.getElementById("phone")?.setAttribute("data-clarity-mask", "true");
let clarityYuklandi = false;
const clarityYukla = () => {
  if (clarityYuklandi) return;
  clarityYuklandi = true;
  const skript = document.createElement("script");
  skript.async = true;
  skript.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
  document.head.append(skript);
};
// Sahifa ochilishini sekinlashtirmaydi: yuklangandan keyin yoki birinchi harakatda ulanadi
window.addEventListener("load", () => setTimeout(clarityYukla, 1500));
["pointerdown", "scroll", "keydown"].forEach((h) => window.addEventListener(h, clarityYukla, { once: true, passive: true }));
