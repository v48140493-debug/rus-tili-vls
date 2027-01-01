// Statistika: kirdi, lid, thankyou, tugma. Telefon raqam bu yerga yuborilmaydi
const STAT_URL = "https://script.google.com/macros/s/AKfycbz6cWgbBbxSbXjF5p40QhzYnox81bfdKPE3kKw3Y-CLxcqpAWJpnKc759p3MzTAEiCe/exec";
const STAT_SAYT = "oq";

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
    fetch(STAT_URL, {
      method: "POST", mode: "no-cors", credentials: "omit", keepalive: true,
      body: JSON.stringify({ sayt: STAT_SAYT, hodisa, odam }),
    }).catch(() => localStorage.removeItem("st_" + hodisa));
  } catch { /* brauzer xotirani yopgan bo'lsa, sanalmaydi */ }
};

const statTugma = document.getElementById("telegram");
if (statTugma) {
  window.stat("thankyou");
  statTugma.addEventListener("click", () => window.stat("tugma"));
} else {
  // Sahifa ochilishiga xalaqit bermaslik uchun yuklanib bo'lgach yuboriladi
  const kirdi = () => window.stat("kirdi");
  window.addEventListener("load", () => setTimeout(kirdi, 500));
  window.addEventListener("pagehide", kirdi);
}
