// 100 г-д ногдох утгыг жинд хөрвүүлнэ. Дутуу утгыг тэг гэж үзэхгүй.
export const nutrientFields = [
  { key: "energy", ref: "Energy (kcal)", mn: "Илчлэг", en: "Energy", unit: "kcal", section: "proximates" },
  { key: "protein", ref: "Protein (g)", mn: "Уураг", en: "Protein", unit: "g", section: "proximates" },
  { key: "fat", ref: "Fat (g)", mn: "Өөх тос", en: "Fat", unit: "g", section: "proximates" },
  { key: "carbohydrate", ref: "Carbohydrate (g)", mn: "Нүүрс ус", en: "Carbohydrate", unit: "g", section: "proximates" },
  { key: "calcium", ref: "Calcium (mg)", mn: "Кальци", en: "Calcium", unit: "mg", section: "minerals" },
  { key: "iron", ref: "Iron (mg)", mn: "Төмөр", en: "Iron", unit: "mg", section: "minerals" },
  { key: "phosphorus", ref: "Phosphorus (mg)", mn: "Фосфор", en: "Phosphorus", unit: "mg", section: "minerals" },
  { key: "vitaminC", ref: "Vitamin C (mg)", mn: "С амин дэм", en: "Vitamin C", unit: "mg", section: "vitamins" }
];
export function validWeight(value) {
  return value !== "" && Number.isFinite(Number(value)) && Number(value) > 0;
}
export function numeric(value) {
  if (value == null || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
export function calculateAmount(food, field, weight) {
  const n = numeric(food[field.key] ?? food[field.section]?.[field.ref]);
  return n === null || !validWeight(weight) ? null : n * Number(weight) / 100;
}
export function totalAmount(items, field) {
  if (!items.length) return null;
  const amounts = items.map(({food, weight}) => calculateAmount(food, field, weight));
  return amounts.some(n => n === null) ? null : amounts.reduce((a, b) => a + b, 0);
}
export function percentage(amount, reference) {
  const n = numeric(reference);
  return amount === null || n === null || n <= 0 ? null : amount / n * 100;
}
export function formatAmount(n) { return n == null ? "—" : n.toFixed(2); }
