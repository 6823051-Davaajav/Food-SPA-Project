import { initRouter } from "./router.js";
import { routes } from "./routes.js";
import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import { toggleLanguage, getCurrentLanguage } from "./i18n/i18n.js";

// Footer шинэчлэх
function updateFooter() {

  const footer = document.getElementById("footer");

  if (!footer) return;

  footer.innerHTML = renderFooter();
}

// Navbar шинэчлэх
function updateNavbar() {
  document.documentElement.lang = getCurrentLanguage();

  const navbar = document.getElementById("navbar");

  if (!navbar) return;

  navbar.innerHTML = renderNavbar();

  const langButton = document.getElementById("langToggle");

  if (langButton) {

    langButton.addEventListener("click", (event) => {

      event.preventDefault();

      toggleLanguage();

      updateNavbar();
      updateFooter();

      const currentPage =
        routes[location.hash || "#/overview"] || routes["#/404"];

      currentPage();

    });
  }
}

// Хуудас солигдох үед
window.addEventListener("hashchange", () => {

  updateNavbar();
  updateFooter();

});

// Системийг эхлүүлэх
updateNavbar();
updateFooter();

initRouter(routes);