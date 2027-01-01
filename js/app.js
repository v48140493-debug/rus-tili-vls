const modal = document.getElementById("modal");
const list = document.getElementById("countries");
const countryButton = document.getElementById("country");
const phoneInput = document.getElementById("phone");
const phoneError = document.getElementById("phoneError");

document.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => modal.showModal()));
document.getElementById("close").addEventListener("click", () => modal.close());
// Oynadan tashqariga bosilsa, yopiladi
modal.addEventListener("mousedown", (e) => {
  const box = modal.getBoundingClientRect();
  if (e.target === modal && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) modal.close();
});

// Nomi, kodi, bayrog'i, raqam guruhlari
const COUNTRIES = `
Uzbekistan|998|UZ|2322
Tajikistan|992|TJ|234
Qirg'iziston|996|KG|333
Qozog'iston|7|KZ|334
Turkmaniston|993|TM|134
AQSH|1|US|334
Janubiy Koreya|82|KR|244
Turkiya|90|TR|3322
Rossiya|7|RU|334
BAA (Dubay)|971|AE|234
United Kingdom|44|GB|433
Ireland|353|IE|234
France|33|FR|12222
Germany|49|DE|47
Italy|39|IT|334
Spain|34|ES|3222
Portugal|351|PT|333
Netherlands|31|NL|333
Belgium|32|BE|3222
Luxembourg|352|LU|333
Switzerland|41|CH|2322
Austria|43|AT|334
Polsha|48|PL|333
Czechia|420|CZ|333
Slovakia|421|SK|333
Hungary|36|HU|234
Slovenia|386|SI|233
Croatia|385|HR|234
Bosnia & Herzegovina|387|BA|233
Serbia|381|RS|234
Montenegro|382|ME|233
North Macedonia|389|MK|233
Albania|355|AL|234
Greece|30|GR|334
Bulgaria|359|BG|234
Romania|40|RO|333
Moldova|373|MD|233
Ukraine|380|UA|234
Belarus|375|BY|2322
Lithuania|370|LT|35
Latvia|371|LV|233
Estonia|372|EE|44
Norway|47|NO|323
Sweden|46|SE|234
Denmark|45|DK|2222
Finland|358|FI|234
Iceland|354|IS|34
Malta|356|MT|44
Cyprus|357|CY|233
Monaco|377|MC|12222
Andorra|376|AD|33
Liechtenstein|423|LI|34
Kosovo|383|XK|233
Georgia|995|GE|3222
Azerbaijan|994|AZ|2322
Armenia|374|AM|233
China|86|CN|344
Japan|81|JP|244
India|91|IN|55
Pakistan|92|PK|334
Bangladesh|880|BD|244
Sri Lanka|94|LK|234
Nepal|977|NP|334
Afghanistan|93|AF|234
Indonesia|62|ID|344
Malaysia|60|MY|234
Singapore|65|SG|44
Thailand|66|TH|234
Vietnam|84|VN|234
Philippines|63|PH|334
Cambodia|855|KH|233
Laos|856|LA|244
Myanmar|95|MM|144
Mongolia|976|MN|44
Hong Kong|852|HK|44
Macau|853|MO|44
Maldives|960|MV|34
Brunei|673|BN|34
Timor-Leste|670|TL|44
Saudi Arabia|966|SA|234
Qatar|974|QA|44
Kuwait|965|KW|44
Oman|968|OM|44
Bahrain|973|BH|44
Jordan|962|JO|144
Lebanon|961|LB|233
Syria|963|SY|234
Iraq|964|IQ|334
Iran|98|IR|334
Israel|972|IL|234
Palestine|970|PS|234
Yemen|967|YE|234
`.trim().split("\n").map((row) => {
  const [name, code, iso, groups] = row.split("|");
  const flag = String.fromCodePoint(...[...iso].map((c) => 127397 + c.charCodeAt(0)));
  return { name, code, flag, groups: [...groups].map(Number) };
});
let country = COUNTRIES[0];

function format(digits) {
  let at = 0;
  return country.groups.map((size) => digits.slice(at, (at += size))).filter(Boolean).join(" ");
}
function fullLength() {
  return country.groups.reduce((a, b) => a + b, 0);
}
function phoneDigits() {
  let digits = phoneInput.value.replace(/\D/g, "");
  // Brauzer raqamni kodi bilan to'ldirsa, kodni olib tashlaymiz
  if (digits.length > fullLength() && digits.startsWith(country.code)) digits = digits.slice(country.code.length);
  return digits.slice(0, fullLength());
}

function toggleList(open) {
  list.hidden = !open;
  countryButton.setAttribute("aria-expanded", String(open));
}
function choose(next) {
  country = next;
  document.getElementById("flag").textContent = next.flag;
  document.getElementById("code").textContent = "+" + next.code;
  phoneInput.value = "";
  phoneInput.placeholder = next === COUNTRIES[0] ? "88 888 88 88" : format("123456789012");
  phoneError.textContent = "";
  toggleList(false);
  phoneInput.focus();
}
countryButton.addEventListener("click", () => {
  if (!list.children.length) {
    COUNTRIES.forEach((item) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span>${item.name.replace("&", "&amp;")}</span><span>+${item.code} ${item.flag}</span>`;
      button.addEventListener("click", () => choose(item));
      row.append(button);
      list.append(row);
    });
  }
  toggleList(list.hidden);
});
document.addEventListener("click", (e) => {
  if (!countryButton.contains(e.target) && !list.contains(e.target)) toggleList(false);
});
modal.addEventListener("close", () => toggleList(false));

phoneInput.addEventListener("input", () => {
  // Kursor o'rtada bo'lsa, tahrirlashga xalaqit bermaymiz
  if (phoneInput.selectionStart === phoneInput.value.length) phoneInput.value = format(phoneDigits());
  phoneError.textContent = "";
  phoneInput.removeAttribute("aria-invalid");
});

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const digits = phoneDigits();
  if (digits.length !== fullLength()) {
    phoneError.textContent = "Telefon raqam mos emas!";
    phoneInput.setAttribute("aria-invalid", "true");
    return phoneInput.focus();
  }
  const now = new Date();
  const zone = { timeZone: "Asia/Tashkent" };
  const lead = {
    TelefonRaqam: `+${country.code} ${format(digits)}`,
    SanaSoat: `${now.toLocaleDateString("en-GB", zone)} - ${now.toLocaleTimeString("en-GB", zone)}`,
  };
  try {
    localStorage.setItem("formData", JSON.stringify(lead));
    window.stat?.("lid");
    window.location.href = "./thankYou.html";
  } catch {
    phoneError.textContent = "Brauzer ma’lumotni saqlashga ruxsat bermadi. Sahifani oddiy oynada oching.";
  }
});
