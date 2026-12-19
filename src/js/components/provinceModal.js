import { escapeHtml as esc } from "../fn/format.js";

export function renderProvinceModal(en) {
  return `<dialog id="provinceModal" class="province-dialog" aria-labelledby="provinceTitle">
    <header class="province-dialog-head"><h2 id="provinceTitle" class="title is-4"></h2>
      <button id="closeProvince" class="delete" aria-label="${en ? "Close" : "Хаах"}"></button></header>
    <div id="provinceFoodList" class="province-dialog-body"></div>
    <footer class="province-dialog-actions">
      <span id="provinceCount" aria-live="polite"></span>
      <button id="selectAllProvince" class="button is-light">${en ? "Select all" : "Бүгдийг сонгох"}</button>
      <button id="provinceSearch" class="button is-success" disabled>${en ? "Search" : "Хайх"}</button>
      <button id="provinceCalculate" class="button is-link is-light" disabled>${en ? "Calculate" : "Тооцоолох"}</button>
      <button id="cancelProvince" class="button">${en ? "Close" : "Хаах"}</button>
    </footer></dialog>`;
}

export function initProvinceModal(app, en) {
  const modal = app.querySelector("#provinceModal");
  const list = modal.querySelector("#provinceFoodList");
  const selected = () => [...list.querySelectorAll("input:checked")].map(el => el.value);
  let trigger = null;
  function sync() {
    const n = selected().length;
    modal.querySelector("#provinceCount").textContent = en ? n + " selected" : n + " сонгосон";
    for (const id of ["#provinceSearch", "#provinceCalculate"]) modal.querySelector(id).disabled = !n;
  }
  function close() { if (modal.open) modal.close(); }
  modal.addEventListener("close", () => trigger?.focus());
  modal.addEventListener("click", e => { if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  }});
  modal.querySelector("#closeProvince").onclick = close;
  modal.querySelector("#cancelProvince").onclick = close;
  list.addEventListener("change", sync);
  modal.querySelector("#selectAllProvince").onclick = () => {
    list.querySelectorAll("input").forEach(el => el.checked = true); sync();
  };
  function navigate(route, key) {
    sessionStorage.setItem(key, JSON.stringify(selected()));
    close(); location.hash = route;
  }
  modal.querySelector("#provinceSearch").onclick = () => navigate("#/search", "provinceSearchIds");
  modal.querySelector("#provinceCalculate").onclick = () => navigate("#/calculation", "provinceCalculationIds");
  return (province, foods, source) => {
    trigger = source;
    modal.querySelector("#provinceTitle").textContent = en ? province.en : province.mn + " аймаг";
    list.innerHTML = foods.length ? foods.map(food => `<label class="province-food"><input type="checkbox" value="${esc(String(food.id))}" checked> <span>${esc(en ? food.nameEn || food.name : food.name)}</span></label>`).join("")
      : `<p>${en ? "No food records available." : "Хүнсний мэдээлэл байхгүй."}</p>`;
    sync(); if (!modal.open) modal.showModal();
  };
}
