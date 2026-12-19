import { renderPageLayout } from "../layouts/pageLayout.js";
import { gridPageLayout } from "../layouts/gridPageLayout.js";
import { getBooks } from "../services/bookService.js";
import { renderBookCard } from "../components/bookCard.js";
import {
  renderPdfModal,
  initPdfModal
} from "../components/pdfModal.js";
import {
  t,
  getCurrentLanguage
} from "../i18n/i18n.js";

export async function renderBooksPage() {

  const en = getCurrentLanguage() === "en";

  const app = document.getElementById("app");
  if (!app) return;
  const loading = document.createElement("p");
  loading.className = "section";
  loading.textContent = en ? "Loading books..." : "Ном ачаалж байна...";
  app.replaceChildren(loading);
  let books;
  try {
    books = await getBooks();
  } catch (error) {
    if (loading.isConnected) loading.textContent = en ? "Books could not be loaded." : "Ном ачаалж чадсангүй.";
    return;
  }
  if (!loading.isConnected) return;

  const content = `
    <p class="mb-5">
      ${en
        ? "Books and reference materials"
        : "Ном, гарын авлага, судалгааны материал"}
    </p>

    ${gridPageLayout(
      books,
      book => renderBookCard(book, en)
    )}

    ${renderPdfModal(en)}
  `;

  document.getElementById("app").innerHTML =
    renderPageLayout({
      id: "books",
      title: t("books"),
      content: content
    });

  initPdfModal();
}