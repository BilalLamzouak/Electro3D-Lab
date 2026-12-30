// Printable lab report: the browser's print dialog saves it as PDF.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** figures: trusted markup (img/svg built by the app); tables: [{ heading, rows: [[label, value]] }] */
export async function printReport({ lang, title, figures = [], tables = [], notes = "" }) {
  const tx = (en, fr, ar) => ({ en, fr, ar })[lang] ?? en;
  let box = document.getElementById("print-report");
  if (!box) {
    box = document.createElement("div");
    box.id = "print-report";
    document.body.appendChild(box);
  }
  box.dir = lang === "ar" ? "rtl" : "ltr";
  box.innerHTML = `
    <h1>Electro3D Lab — ${esc(title)}</h1>
    <p>${tx("Date", "Date", "التاريخ")}: ${esc(new Date().toLocaleDateString(tx("en-GB", "fr-FR", "ar-MA")))} &nbsp;|&nbsp; ${tx("Name", "Nom", "الاسم")}: ______________________</p>
    <div class="report-figures">${figures.join("")}</div>
    ${tables.map((t) => `<h2>${esc(t.heading)}</h2><table>${t.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>`).join("")}
    ${notes ? `<h2>${tx("Model assumptions", "Hypothèses du modèle", "فرضيات النموذج")}</h2><p>${esc(notes)}</p>` : ""}
    <h2>${tx("Observations", "Observations", "الملاحظات")}</h2><div class="report-lines"></div>`;
  await Promise.all([...box.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
  window.print();
}
