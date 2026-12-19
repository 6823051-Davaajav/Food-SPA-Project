import { renderProvinceModal, initProvinceModal } from "../components/provinceModal.js";

import { getCurrentLanguage } from "../i18n/i18n.js";
import { getNutritions } from "../services/nutritionService.js";
import { getFoodsByProvince } from "../services/mapService.js";

export async function renderOverviewPage() {
  const app = document.getElementById("app");
  if (!app) return;

  const isEnglish = getCurrentLanguage() === "en";

  const provinces = [
    { mn: "Төв", en: "Tuv", x: 56, y: 49 },
    { mn: "Хэнтий", en: "Khentii", x: 70, y: 43 },
    { mn: "Сэлэнгэ", en: "Selenge", x: 55, y: 30 }
  ];

  app.innerHTML = `
    <section class="section overview-section">
      <div class="container">

        <h1 class="title overview-title">
          ${isEnglish
            ? "Food Composition Database Introduction"
            : "Мэдээллийн сангийн танилцуулга"}
        </h1>

        <div class="columns is-variable is-6">

          <div class="column is-8">
            <div class="overview-map">

              <img
                src="./img/map.svg"
                alt="${isEnglish
                  ? "Map of Mongolia"
                  : "Монгол Улсын газрын зураг"}"
                class="overview-map-image"
                style="filter: none;"
              />

              ${provinces.map(p => `
                <button
                  type="button"
                  class="overview-map-marker"
                  data-province="${p.en}"
                  style="left:${p.x}%;top:${p.y}%;"
                  title="${isEnglish ? p.en : p.mn}"
                  aria-label="${isEnglish ? p.en : p.mn}"
                  aria-pressed="false"
                >📍</button>
              `).join("")}

            </div>
          </div>

          <div class="column is-4">
            <div class="overview-description">

              <p>
                ${isEnglish
                  ? `This web application provides information
                     about the nutritional composition of
                     Mongolian food products. Users can search
                     food products and view their energy,
                     protein, fat and carbohydrate content.`
                  : `Энэхүү веб программ нь Монгол орны хүнсний
                     бүтээгдэхүүний найрлага, шим тэжээлийн
                     мэдээллийг хэрэглэгчдэд хүргэх зорилготой.
                     Хэрэглэгч хүнсний бүтээгдэхүүний илчлэг,
                     уураг, өөх тос, нүүрс усны агууламжийг
                     харах боломжтой.`}
              </p>

              <p class="mt-4">
                ${isEnglish
                  ? `The interactive map allows users to select
                     a province and explore available food
                     information. The system supports both
                     Mongolian and English languages.`
                  : `Газрын зураг дээрх тэмдэглэгээг сонгосноор
                     тухайн аймагт хамаарах хүнсний мэдээллийг
                     харах боломжтой. Систем нь Монгол болон
                     Англи хэлээр ажиллана.`}
              </p>

              <div class="field mt-5">
                <label class="label" for="provinceSelect">
                  ${isEnglish
                    ? "Select province"
                    : "Аймаг сонгох"}
                </label>

                <div class="select is-fullwidth">
                  <select id="provinceSelect">

                    <option value="">
                      ${isEnglish
                        ? "Choose a province"
                        : "Аймгаа сонгоно уу"}
                    </option>

                    ${provinces.map(p => `
                      <option value="${p.en}">
                        ${isEnglish ? p.en : p.mn}
                      </option>
                    `).join("")}

                  </select>
                </div>
              </div>

              <div id="provinceResults"
                   class="mt-4"
                   aria-live="polite">
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
    ${renderProvinceModal(isEnglish)}
  `;

  const select = document.getElementById("provinceSelect");
  const results = document.getElementById("provinceResults");
  const markers = app.querySelectorAll(".overview-map-marker");
  const openProvince = initProvinceModal(app, isEnglish);

  try {
    const foods = await getNutritions();

    function showProvince(province) {
      results.replaceChildren();

      markers.forEach(marker => {
        const active = marker.dataset.province === province;

        marker.classList.toggle("is-active", active);
        marker.setAttribute("aria-pressed", String(active));
      });

      if (!province) return;

      const filtered = getFoodsByProvince(foods, province);

      if (filtered.length === 0) {
        results.textContent = isEnglish
          ? "No food information found."
          : "Хүнсний мэдээлэл олдсонгүй.";
        return;
      }

      const list = document.createElement("ul");
      list.className = "menu-list";

      filtered.forEach(food => {
        const item = document.createElement("li");

        item.textContent = `${
          isEnglish
            ? (food.nameEn || food.name)
            : food.name
        } — ${food.energy} kcal`;

        list.appendChild(item);
      });

      results.replaceChildren(list);
    }

    select.addEventListener("change", () => {
      showProvince(select.value);
      const p = provinces.find(p => p.en === select.value);
      if (p) openProvince(p, getFoodsByProvince(foods, p.en), select);
    });

    markers.forEach(marker => {
      marker.addEventListener("click", () => {
        select.value = marker.dataset.province;
        showProvince(select.value);
        const p = provinces.find(p => p.en === select.value);
        if (p) openProvince(p, getFoodsByProvince(foods, p.en), marker);
      });
    });

  } catch (error) {
    console.error(error);

    results.textContent = isEnglish
      ? "Failed to load food data."
      : "Хүнсний мэдээлэл ачаалахад алдаа гарлаа.";
  }
}
