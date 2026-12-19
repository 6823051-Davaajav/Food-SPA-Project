import { getCurrentLanguage } from "../i18n/i18n.js";

let nutrientRequirementsCache = null;

// JSON өгөгдлийг унших
export async function getNutrientRequirements() {
  if (nutrientRequirementsCache) {
    return nutrientRequirementsCache;
  }

  const response = await fetch(
    "./data/nutrientRequirements.json"
  );

  if (!response.ok) {
    throw new Error("Failed to load nutrient requirements data");
  }

  const data = await response.json();

  nutrientRequirementsCache = Array.isArray(data)
    ? data
    : [];

  return nutrientRequirementsCache;
}

// Насны утгыг авах
export function getAgeValue(age) {
  if (age && typeof age === "object") {
    return age.en || "";
  }

  return age || "";
}

// Насны мэдээллийг сонгосон хэлээр харуулах
export function getAgeLabel(age) {
  if (age && typeof age === "object") {
    const language = getCurrentLanguage();

    return age[language] || age.en || "";
  }

  return age || "";
}

// Нас болон хүйсээр шим тэжээлийн хэрэгцээ хайх
export async function getRequirementByAgeGender(age, gender) {
  const data = await getNutrientRequirements();

  return data.find(
    item =>
      getAgeValue(item.age) === age &&
      item.gender === gender
  ) || null;
}

// Насны сонголтын жагсаалт үүсгэх
export async function getRequirementAgeOptions() {
  const data = await getNutrientRequirements();
  const ageMap = new Map();

  data.forEach(item => {
    const value = getAgeValue(item.age);

    if (!ageMap.has(value)) {
      ageMap.set(value, item.age);
    }
  });

  return [...ageMap.entries()].map(([value, label]) => ({
    value,
    label
  }));
}