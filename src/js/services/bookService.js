let cache;
export async function getBooks() {
  if (cache) return cache;
  const response = await fetch("./data/books.json");
  if (!response.ok) throw new Error("Failed to load books");
  cache = await response.json();
  return cache;
}
