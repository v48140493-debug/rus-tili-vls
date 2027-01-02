// Havolalarni faqat qo'shtirnoqlar orasiga qo'ying

const SHEET_URL = "https://script.google.com/macros/s/AKfycbx7xzIVr8NKk5VDXMxYpygaqsZSXeXFIFUHJ5nONjkX_ptWFs_nDAEYZRgXUBRLtVQ/exec";
const TELEGRAM_URL = "";
const error = document.getElementById("error");
const retry = document.getElementById("retry");

async function sendFormData() {
  const raw = localStorage.getItem("formData");
  if (!raw) return;
  retry.disabled = true;
  try {
    const lead = JSON.parse(raw);
    const body = new FormData();
    body.append("sheetName", "Lead");
    body.append("Ism", lead.Ism || "");
    body.append("Telefon raqam", lead.TelefonRaqam);
    body.append("Royhatdan o'tgan vaqti", lead.SanaSoat);
    body.append("Sayt", "rus-tili-vls");
    const response = await fetch(SHEET_URL, { method: "POST", body });
    const answer = await response.text();
    // Apps Script xato bo'lsa ham 200 qaytarishi mumkin, shuning uchun javob ichini ham tekshiramiz
    if (!response.ok || /"(result|status)"\s*:\s*"error"|"(ok|success)"\s*:\s*false/.test(answer)) {
      throw new Error(answer.slice(0, 200));
    }
    localStorage.removeItem("formData");
    error.hidden = true;
  } catch (reason) {
    console.error("Ariza yuborilmadi:", reason);
    error.hidden = false;
  } finally {
    retry.disabled = false;
  }
}

if (TELEGRAM_URL) document.getElementById("telegram").href = TELEGRAM_URL;
retry.addEventListener("click", sendFormData);
sendFormData();
