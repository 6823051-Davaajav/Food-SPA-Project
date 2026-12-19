import { getCurrentLanguage } from "../i18n/i18n.js";
import { getNutritions } from "../services/nutritionService.js";

import {
  getRequirementAgeOptions,
  getAgeLabel,
  getRequirementByAgeGender
} from "../services/nutrientRequirementService.js";

export async function renderCalculationPage() {
  const app = document.getElementById("app");
  if (!app) return;

  const en = getCurrentLanguage() === "en";

  app.innerHTML = `
    <section class="section">
      <div class="container">

        <h1 class="title overview-title">
          ${en ? "Food Calculator" : "Хүнсний тооцоолуур"}
        </h1>

        <p class="mb-5">
          ${en
            ? "Calculate food nutrients and compare daily requirements."
            : "Хүнсний шим тэжээлийг тооцоолж, хоногийн хэрэгцээтэй харьцуулна."}
        </p>

        <div class="columns">

          <div class="column is-6">
            <label class="label" for="foodSelect">
              ${en ? "Select food" : "Хүнс сонгох"}
            </label>

            <div class="select is-fullwidth">
              <select id="foodSelect"></select>
            </div>
          </div>

          <div class="column is-6">
            <label class="label" for="foodWeight">
              ${en ? "Weight (g)" : "Хэмжээ (грамм)"}
            </label>

            <input
              class="input"
              id="foodWeight"
              type="number"
              min="1"
              value="100"
            />
          </div>

        </div>

        <div class="columns">

          <div class="column is-5">
            <label class="label" for="ageSelect">
              ${en ? "Age group" : "Насны ангилал"}
            </label>

            <div class="select is-fullwidth">
              <select id="ageSelect"></select>
            </div>
          </div>

          <div class="column is-5">
            <label class="label" for="genderSelect">
              ${en ? "Gender" : "Хүйс"}
            </label>

            <div class="select is-fullwidth">
              <select id="genderSelect">

                <option value="male">
                  ${en ? "Male" : "Эрэгтэй"}
                </option>

                <option value="female">
                  ${en ? "Female" : "Эмэгтэй"}
                </option>

              </select>
            </div>
          </div>

          <div class="column is-2">
            <label class="label">&nbsp;</label>

            <button
              type="button"
              id="calculateBtn"
              class="button is-success is-fullwidth"
              disabled
            >
              ${en ? "Calculate" : "Тооцоолох"}
            </button>
          </div>

        </div>

        <div id="calculationResult" class="mt-5"></div>

      </div>
    </section>
  `;

  const foodSelect = document.getElementById("foodSelect");
  const ageSelect = document.getElementById("ageSelect");
  const genderSelect = document.getElementById("genderSelect");
  const weightInput = document.getElementById("foodWeight");
  const result = document.getElementById("calculationResult");
  const button = document.getElementById("calculateBtn");

  try {

    // Хүнсний мэдээлэл болон насны ангилал унших
    const foods = await getNutritions();
    const ages = await getRequirementAgeOptions();

    // Хүнсний сонголтын жагсаалт
    foods.forEach((food, index) => {
      const option = document.createElement("option");

      option.value = index;
      option.textContent = en
        ? (food.nameEn || food.name)
        : food.name;

      foodSelect.appendChild(option);
    });

    // Насны сонголтын жагсаалт
    ages.forEach(age => {
      const option = document.createElement("option");

      option.value = age.value;
      option.textContent = getAgeLabel(age.label);

      ageSelect.appendChild(option);
    });

    button.disabled = foods.length === 0 || ages.length === 0;

    // Тооцоолох товч
    button.addEventListener("click", async () => {

      const food = foods[Number(foodSelect.value)];
      const weight = Number(weightInput.value);
      const age = ageSelect.value;
      const gender = genderSelect.value;

      // Оролтын утгыг шалгах
      if (!food || !Number.isFinite(weight) || weight <= 0) {

        result.textContent = en
          ? "Enter a valid weight."
          : "Зөв хэмжээ оруулна уу.";

        return;
      }

      try {

        // Нас, хүйсээр хоногийн хэрэгцээ авах
        const requirement =
          await getRequirementByAgeGender(age, gender);

        // JSON файлын proximates өгөгдлийг авах
        const daily = requirement?.proximates || {};

        // Хүнсний шим тэжээл тооцоолох
        function calculate(value) {

          if (
            value == null ||
            value === "" ||
            !Number.isFinite(Number(value))
          ) {
            return null;
          }

          return Number(value) * weight / 100;
        }

        // Хоногийн хэрэгцээний хувь тооцоолох
        function percentage(value, dailyValue) {

          if (
            value == null ||
            dailyValue == null ||
            !Number.isFinite(Number(dailyValue)) ||
            Number(dailyValue) <= 0
          ) {
            return "—";
          }

          return (
            value / Number(dailyValue) * 100
          ).toFixed(1) + "%";
        }

        // Хүснэгтийн өгөгдөл
        const rows = [
          {
            name: en ? "Energy" : "Илчлэг",
            amount: calculate(food.energy),
            daily: daily["Energy (kcal)"],
            unit: "kcal"
          },
          {
            name: en ? "Protein" : "Уураг",
            amount: calculate(food.protein),
            daily: daily["Protein (g)"],
            unit: "g"
          },
          {
            name: en ? "Fat" : "Өөх тос",
            amount: calculate(food.fat),
            daily: daily["Fat (g)"],
            unit: "g"
          },
          {
            name: en ? "Carbohydrate" : "Нүүрс ус",
            amount: calculate(food.carbohydrate),
            daily: daily["Carbohydrate (g)"],
            unit: "g"
          }
        ];

        // Тоон утгыг форматлах
        function formatValue(value, unit) {

          return value != null &&
            value !== "" &&
            Number.isFinite(Number(value))
            ? Number(value).toFixed(2) + " " + unit
            : "—";
        }

        // Үр дүн харуулах
        result.innerHTML = `

          <h2 class="title is-4">
            ${en
              ? "Calculation results"
              : "Тооцооллын үр дүн"}
          </h2>

          ${!requirement?.proximates ? `
            <div class="notification is-warning is-light">
              ${en
                ? "Daily requirement data not found."
                : "Хоногийн хэрэгцээний мэдээлэл олдсонгүй."}
            </div>
          ` : ""}

          <div class="table-container">

            <table class="table is-bordered is-striped is-fullwidth">

              <thead>
                <tr>
                  <th>
                    ${en ? "Nutrient" : "Шим тэжээл"}
                  </th>

                  <th>
                    ${en ? "Amount" : "Хэмжээ"}
                  </th>

                  <th>
                    ${en
                      ? "Daily requirement"
                      : "Хоногийн хэрэгцээ"}
                  </th>

                  <th>
                    ${en ? "Percentage" : "Хангалтын хувь"}
                  </th>
                </tr>
              </thead>

              <tbody>

                ${rows.map(row => `
                  <tr>

                    <td>${row.name}</td>

                    <td>
                      ${formatValue(row.amount, row.unit)}
                    </td>

                    <td>
                      ${formatValue(row.daily, row.unit)}
                    </td>

                    <td>
                      ${percentage(row.amount, row.daily)}
                    </td>

                  </tr>
                `).join("")}

              </tbody>

            </table>

          </div>

          <p class="is-size-7 has-text-grey">
            ${en
              ? "Results are based on the reference dataset."
              : "Үр дүнг мэдээллийн сангийн жишиг өгөгдөлд үндэслэн тооцоолсон."}
          </p>
        `;

      } catch (error) {

        console.error(error);

        result.textContent = en
          ? "Calculation failed."
          : "Тооцоолол хийхэд алдаа гарлаа.";
      }

    });

  } catch (error) {

    console.error(error);

    result.textContent = en
      ? "Failed to load data."
      : "Мэдээлэл ачаалахад алдаа гарлаа.";
  }
}