export function renderPdfModal(en) {
  return `
    <div id="pdfModal" class="modal"
         role="dialog" aria-modal="true"
         aria-labelledby="pdfModalTitle">

      <div class="modal-background"></div>

      <div class="modal-card pdf-modal-card">

        <header class="modal-card-head">

          <p id="pdfModalTitle" class="modal-card-title">
            ${en ? "Read book" : "Ном унших"}
          </p>

          <button
            type="button"
            class="delete"
            id="closePdfModal"
            aria-label="${en ? "Close" : "Хаах"}">
          </button>

        </header>

        <section class="modal-card-body pdf-modal-body">

          <iframe
            id="pdfFrame"
            title="PDF Viewer"
            src="about:blank">
          </iframe>

        </section>

        <footer class="modal-card-foot">

          <a
            id="openPdfNewTab"
            class="button is-success"
            target="_blank"
            rel="noopener noreferrer">
            ${en
              ? "Open in new tab"
              : "Шинэ цонхонд нээх"}
          </a>

          <button
            type="button"
            id="closePdfBtn"
            class="button">
            ${en ? "Close" : "Хаах"}
          </button>

        </footer>

      </div>
    </div>
  `;
}

export function initPdfModal() {

  const modal = document.getElementById("pdfModal");
  const frame = document.getElementById("pdfFrame");
  const openLink = document.getElementById("openPdfNewTab");

  if (!modal || !frame || !openLink) return;

  let activeButton = null;

  // PDF файл нээх
  document.querySelectorAll(".read-book")
    .forEach(button => {

      button.addEventListener("click", () => {

        const pdf = button.dataset.pdf;

        if (!pdf) return;

        activeButton = button;

        frame.src = pdf;
        modal.querySelector("#pdfModalTitle").textContent = button.dataset.title || "PDF";
        openLink.href = pdf;

        modal.classList.add("is-active");

        document.getElementById("closePdfModal")?.focus();

      });

    });

  // PDF цонх хаах
  function closeModal() {

    modal.classList.remove("is-active");

    frame.src = "about:blank";

    openLink.removeAttribute("href");

    activeButton?.focus();

  }

  // Дээд талын X товч
  document.getElementById("closePdfModal")
    ?.addEventListener("click", closeModal);

  // Доод талын хаах товч
  document.getElementById("closePdfBtn")
    ?.addEventListener("click", closeModal);

  // Цонхны гадна талд дарахад хаах
  modal.querySelector(".modal-background")
    ?.addEventListener("click", closeModal);

  // Escape товчоор хаах
  modal.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeModal();
    }

  });

}