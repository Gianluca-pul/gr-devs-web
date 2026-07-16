/* =========================================================
   GR DEVS — script principal
   Sin dependencias externas. Responsabilidades:
   1) menú mobile, 2) año del footer, 3) envío de contacto,
   4) header sólido al scrollear, 5) reveal de contenido al
      hacer scroll (respeta prefers-reduced-motion).
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  setupMobileNav();
  setupFooterYear();
  setupContactForm();
  setupHeaderScroll();
  setupScrollReveal();
});

function setupMobileNav() {
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupFooterYear() {
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/**
 * Sitio estático sin backend: el formulario arma un mailto:
 * con los datos cargados y abre el cliente de correo del
 * usuario. Cuando haya backend o un servicio de formularios
 * (ej. Formspree), reemplazar el contenido de este handler
 * por el fetch/POST correspondiente sin tocar el HTML.
 */
function setupContactForm() {
  var form = document.getElementById("contactForm");
  var note = document.getElementById("formNote");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var nombre = form.nombre.value.trim();
    var email = form.email.value.trim();
    var empresa = form.empresa.value.trim();
    var mensaje = form.mensaje.value.trim();

    var destinatario = "[Completar email]";
    var asunto = "Consulta desde la web - " + nombre;
    var cuerpo =
      "Nombre: " + nombre + "\n" +
      "Email: " + email + "\n" +
      (empresa ? "Empresa: " + empresa + "\n" : "") +
      "\nMensaje:\n" + mensaje;

    var mailtoUrl =
      "mailto:" + encodeURIComponent(destinatario) +
      "?subject=" + encodeURIComponent(asunto) +
      "&body=" + encodeURIComponent(cuerpo);

    window.location.href = mailtoUrl;

    if (note) {
      note.textContent = "Se abrió tu cliente de correo con la consulta cargada. Si no se abrió, escribinos directamente a " + destinatario + ".";
    }
  });
}

/**
 * Header sólido: agrega .is-scrolled después de un pequeño
 * desplazamiento para dar sombra y achicar el padding.
 * requestAnimationFrame evita recalcular en cada evento de scroll.
 */
function setupHeaderScroll() {
  var header = document.getElementById("siteHeader");
  if (!header) return;

  var ticking = false;

  function update() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );

  update();
}

/**
 * Reveal genérico al hacer scroll: cualquier elemento con
 * data-reveal se anima una sola vez al entrar en viewport.
 * El stagger entre hermanos (misma lista/grilla) se calcula
 * acá, así una tarjeta nueva agregada al HTML hereda el
 * comportamiento sin tocar CSS ni este archivo.
 */
function setupScrollReveal() {
  var items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-visible");
    });
    return;
  }

  var siblingIndex = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var index = siblingIndex.get(parent) || 0;
    el.style.transitionDelay = index * 90 + "ms";
    siblingIndex.set(parent, index + 1);
  });

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach(function (el) {
    observer.observe(el);
  });
}
