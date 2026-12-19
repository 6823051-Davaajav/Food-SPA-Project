import { t } from "../i18n/i18n.js";

export function renderFooter() {
  return `
    <div class="app-footer">

      <div class="footer-container">

        <div class="footer-grid">

          <!-- Системийн танилцуулга -->

          <div class="footer-column">

            <h3 class="footer-title">
              ${t("footer.title")}
            </h3>

            <p>
              ${t("footer.description")}
            </p>

          </div>

          <!-- Шуурхай цэс -->

          <div class="footer-column">

            <h3>
              ${t("footer.quickLinks")}
            </h3>

            <a href="#/overview">
              ${t("footer.overview")}
            </a>

            <a href="#/search">
              ${t("footer.search")}
            </a>

            <a href="#/calculation">
              ${t("footer.calculation")}
            </a>

            <a href="#/books">
              ${t("footer.books")}
            </a>

          </div>

          <!-- Холбоо барих -->

          <div class="footer-column">

            <h3>
              ${t("footer.contact")}
            </h3>

            <p>
              ${t("footer.university")}
            </p>

            <a href="#/contact">
              ${t("footer.contactPage")}
            </a>

          </div>

        </div>

        <!-- Footer-ийн доод хэсэг -->

        <div class="footer-bottom">

          <p>
            ${t("footer.copyright")}
          </p>

          <p>
            ${t("footer.developer")}
          </p>

        </div>

      </div>

    </div>
  `;
}