/* =========================================================
   G&R DEVS — script principal
   Sin dependencias externas. Responsabilidades:
   1) menú mobile, 2) año del footer, 3) envío de contacto,
   4) header sólido al scrollear.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  setupMobileNav();
  setupFooterYear();
  setupContactForm();
  setupHeaderScroll();
  setupCopyButtons();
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

    var destinatario = "renlopez08@gmail.com,gphgian@gmail.com";
    var asunto = "Consulta desde la web - " + nombre;
    var cuerpo =
      "Nombre: " + nombre + "\n" +
      "Email: " + email + "\n" +
      (empresa ? "Empresa: " + empresa + "\n" : "") +
      "\nMensaje:\n" + mensaje;

    var mailtoUrl =
      "mailto:" + destinatario +
      "?subject=" + encodeURIComponent(asunto) +
      "&body=" + encodeURIComponent(cuerpo);

    window.location.href = mailtoUrl;

    if (note) {
      note.textContent = "Se abrió tu cliente de correo con la consulta cargada. Si no se abrió, escribinos directamente a " + destinatario + ".";
    }
  });
}

/**
 * Botones "Copiar" junto a cada email: alternativa para quien
 * no tiene un cliente de correo predeterminado y por eso mailto:
 * no le abre nada al hacer clic.
 */
function setupCopyButtons() {
  var buttons = document.querySelectorAll(".copy-btn");

  buttons.forEach(function (button) {
    var defaultLabel = button.textContent;
    var value = button.dataset.copyValue;

    button.addEventListener("click", function () {
      function showCopied() {
        button.textContent = "¡Copiado!";
        button.classList.add("is-copied");
        setTimeout(function () {
          button.textContent = defaultLabel;
          button.classList.remove("is-copied");
        }, 1500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(showCopied, function () {
          window.prompt("Copiá el email:", value);
        });
      } else {
        window.prompt("Copiá el email:", value);
      }
    });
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
