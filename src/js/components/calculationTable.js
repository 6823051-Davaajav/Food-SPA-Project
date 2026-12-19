import { escapeHtml as esc } from "../fn/format.js";
import { calculateAmount, totalAmount, percentage, formatAmount, numeric } from "../fn/nutrientCalculation.js";

export function renderCalculationTable({ items, fields, requirement, en, title, editable }) {
  const label = (mn, english) => en ? english : mn;
  const totalWeight = items.reduce((n, item) => n + Number(item.weight), 0);
  const cols = (values) => values.map(n => `<td class="has-text-right">${n}</td>`).join("");
  return `<h2 class="title is-5 mt-5">${title}</h2>
    <div class="table-container"><table class="table is-fullwidth is-bordered is-striped calculation-table">
    <thead><tr><th>${label("Хүнсний нэр","Food")}</th><th>${label("Хэмжээ (г)","Weight (g)")}</th>
      ${fields.map(f => `<th>${f[en ? "en" : "mn"]} (${f.unit})</th>`).join("")}
      ${editable ? "<th></th>" : ""}</tr></thead>
    <tbody>${items.map(({food, weight}) => `<tr>
      <td>${esc(en ? food.nameEn || food.name : food.name)}</td>
      <td>${editable ? `<input type="number" min="0.01" step="any" class="input calc-weight" data-id="${esc(String(food.id))}" aria-label="${esc(label("Жин","Weight")+" "+food.name)}" value="${weight}">` : formatAmount(Number(weight))}</td>
      ${cols(fields.map(f => formatAmount(calculateAmount(food, f, weight))))}
      ${editable ? `<td><button type="button" class="button is-small is-danger is-light remove-food" data-id="${esc(String(food.id))}" aria-label="${label("Хасах","Remove")}">×</button></td>` : ""}
    </tr>`).join("")}</tbody>
    <tfoot>
      <tr><th>${label("Нийт","Total")}</th><th>${formatAmount(totalWeight)}</th>${cols(fields.map(f => formatAmount(totalAmount(items,f))))}${editable ? "<td></td>" : ""}</tr>
      <tr><th colspan="2">${label("Жишиг хэрэгцээ","Reference value")}</th>${cols(fields.map(f => formatAmount(numeric(requirement?.[f.section]?.[f.ref]))))}${editable ? "<td></td>" : ""}</tr>
      <tr><th colspan="2">${label("Жишиг утгын хувь","% of reference")}</th>${cols(fields.map(f => {const p=percentage(totalAmount(items,f),requirement?.[f.section]?.[f.ref]);return p===null?"—":p.toFixed(1)+"%";}))}${editable ? "<td></td>" : ""}</tr>
    </tfoot></table></div>`;
}
