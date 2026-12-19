export function renderBookCard(book, en) {
  return `
    <article class="card book-card">

      <div class="book-cover">
        ${book.cover
          ? `<img
               src="${book.cover}"
               alt="${en ? book.titleEn : book.title}"
               style="width:100%; height:100%; object-fit:contain;"
             />`
          : "📖"}
      </div>

      <div class="card-content">

        <h2 class="title is-5">
          ${en ? book.titleEn : book.title}
        </h2>

        <p class="mb-4">
          ${en ? book.descriptionEn : book.description}
        </p>

        <button
          type="button"
          class="button is-success is-fullwidth read-book"
          data-pdf="${book.pdf}"
          data-title="${en ? book.titleEn : book.title}"
        >
          ${en ? "Read PDF" : "PDF унших"}
        </button>

      </div>

    </article>
  `;
}