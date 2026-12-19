import { getCurrentLanguage } from "../i18n/i18n.js";
import { getNutritions } from "../services/nutritionService.js";
import { getNutrientRequirements, getAgeValue, getAgeLabel } from "../services/nutrientRequirementService.js";
import { renderCalculationInfo } from "../components/calculationInfo.js";
import { renderCalculationTable } from "../components/calculationTable.js";
import { nutrientFields, validWeight } from "../fn/nutrientCalculation.js";
import { escapeHtml as esc } from "../fn/format.js";

// Хэл солих болон хуудас хооронд шилжихэд сонголтоо хадгална.
const selected = new Map();
let age = "", gender = "male";
export async function renderCalculationPage() {
  const app = document.getElementById("app");
  if (!app) return;
  const en = getCurrentLanguage() === "en", l = (mn, english) => en ? english : mn;
  app.innerHTML = `<section class="section"><div class="container">
    <h1 class="title overview-title">${l("Хүнсний тооцоолуур","Food calculator")}</h1>
    <div class="calc-layout">
      <aside class="calc-sidebar"><h2 class="title is-5">${l("Хүнсний бүлгүүд","Food groups")}</h2>
        <input id="calcFilter" class="input mb-3" placeholder="${l("Хүнсний нэрээр хайх","Search foods")}" aria-label="${l("Хүнс хайх","Search foods")}">
        <div id="calcGroups"></div>
      </aside>
      <div class="calc-main">${renderCalculationInfo(en)}
        <div class="columns is-mobile"><div class="column">
          <label for="ageSelect" class="label">${l("Насны бүлэг","Age group")}</label><div class="select is-fullwidth"><select id="ageSelect"></select></div></div>
          <div class="column"><label for="genderSelect" class="label">${l("Хүйс","Gender")}</label>
          <div class="select is-fullwidth"><select id="genderSelect"><option value="male">${l("Эрэгтэй","Male")}</option><option value="female">${l("Эмэгтэй","Female")}</option></select></div></div></div>
        <div class="buttons"><button id="calculateBtn" class="button is-success">${l("Тооцоолох","Calculate")}</button><button id="clearFoods" class="button is-light">${l("Цэвэрлэх","Clear")}</button></div>
        <p id="calcError" class="has-text-danger" role="alert"></p>
        <div id="calculationResult" aria-live="polite"></div>
      </div></div></div></section>`;
  const root = app.firstElementChild;
  const $ = (q) => root.querySelector(q);
  try {
    const [foods, reference] = await Promise.all([getNutritions(), getNutrientRequirements()]);
    if (!root.isConnected) return;
    const byId = new Map(foods.map(f => [String(f.id), f]));
    try {
      const ids = JSON.parse(sessionStorage.getItem("provinceCalculationIds") || "[]");
      if (Array.isArray(ids)) ids.forEach(id => { if (byId.has(String(id))) selected.set(String(id), 100); });
      sessionStorage.removeItem("provinceCalculationIds");
    } catch {}
    const ageOptions = new Map(reference.map(r => [getAgeValue(r.age), getAgeLabel(r.age)]));
    $("#ageSelect").innerHTML = [...ageOptions].map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join("");
    if (!ageOptions.has(age)) age = [...ageOptions.keys()].find(x => x === "30-59 years") || [...ageOptions.keys()][0] || "";
    $("#ageSelect").value = age; $("#genderSelect").value = gender;
    const result = $("#calculationResult"), error = $("#calcError");
    function groups() {
      const query = $("#calcFilter").value.trim().toLowerCase();
      const grouped = new Map();
      foods.filter(f => [f.name,f.nameEn,f.group,f.groupEn].some(v => String(v || "").toLowerCase().includes(query))).forEach(f => {
        const group = en ? f.groupEn || f.group : f.group;
        if (!grouped.has(group)) grouped.set(group, []);
        grouped.get(group).push(f);
      });
      $("#calcGroups").innerHTML = [...grouped].map(([group,list]) => `<details open><summary>${esc(group)}</summary>
        ${list.map(f => `<label class="calc-food-option"><input type="checkbox" value="${esc(String(f.id))}" ${selected.has(String(f.id)) ? "checked":""}> ${esc(en ? f.nameEn || f.name : f.name)}</label>`).join("")}</details>`).join("");
    }
    function render() {
      error.textContent = "";
      const items = [...selected].filter(([id]) => byId.has(id)).map(([id,weight]) => ({food:byId.get(id),weight}));
      if (!items.length) { result.innerHTML = `<p class="notification is-light">${l("Жагсаалтаас хүнс сонгоно уу.","Choose foods from the sidebar.")}</p>`; return; }
      if (items.some(i => !validWeight(i.weight))) { error.textContent = l("Жин эерэг тоо байх ёстой.","Enter a positive weight."); return; }
      const requirement = reference.find(r => getAgeValue(r.age)===age && r.gender===gender);
      result.innerHTML = renderCalculationTable({items,fields:nutrientFields.filter(f=>f.section==="proximates"),requirement,en,title:l("Илчлэг ба үндсэн шим бодис","Energy and macronutrients"),editable:true})+
        renderCalculationTable({items,fields:nutrientFields.filter(f=>f.section!=="proximates"),requirement,en,title:l("Амин дэм ба эрдэс бодис","Vitamins and minerals"),editable:false})+
        `<p class="help">${l("Одоогийн JSON-д амин дэм, эрдэс бодисын баталгаатай утга байхгүй тул — гэж харуулна.", "The current JSON lacks verified vitamin and mineral values, displayed as —.")}</p>`;
    }
    $("#calcFilter").oninput = groups;
    $("#calcGroups").onchange = e => { if (!e.target.matches("input[type=checkbox]")) return; if (e.target.checked) selected.set(e.target.value,100); else selected.delete(e.target.value); render(); };
    result.addEventListener("change", e => { if (!e.target.matches(".calc-weight")) return; if (!validWeight(e.target.value)) { e.target.classList.add("is-danger"); error.textContent=l("Жин эерэг тоо байх ёстой.","Enter a positive weight."); return; } selected.set(e.target.dataset.id,Number(e.target.value)); render(); });
    result.addEventListener("click", e => { const b=e.target.closest(".remove-food"); if(b){selected.delete(b.dataset.id);groups();render();} });
    $("#ageSelect").onchange = e => {age=e.target.value;render();}; $("#genderSelect").onchange = e => {gender=e.target.value;render();};
    $("#calculateBtn").onclick = () => {
      const inputs=[...result.querySelectorAll(".calc-weight")];
      if(inputs.some(i=>!validWeight(i.value))) {error.textContent=l("Жин эерэг тоо байх ёстой.","Enter a positive weight.");return;}
      inputs.forEach(i=>selected.set(i.dataset.id,Number(i.value)));render();
    };
    $("#clearFoods").onclick = () => {selected.clear();groups();render();};
    groups(); render();
  } catch (e) { console.error(e); if(root.isConnected) $("#calcError").textContent=l("Өгөгдөл ачаалсангүй.","Could not load data."); }
}
