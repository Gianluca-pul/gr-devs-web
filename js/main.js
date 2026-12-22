/* =========================================================
   GR Devs — script principal
   Sin dependencias externas. Responsabilidades:
   1) menú (isla) y sección actual, 2) año del footer,
   3) envío de contacto y botones de copiar, 4) corriente en el
   logo del inicio, 5) tarjetas que aparecen al verse,
   6) "¿Qué necesitás?", 7) los 6 pasos, 8) mensaje de WhatsApp.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  setupIsland();
  setupFooterYear();
  setupContactForm();
  setupCopyButtons();
  setupLogoCurrent();
  setupReveal();
  setupNeeds();
  setupSteps();
  setupWhatsappMessage();
});

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Menú: en pantallas anchas la isla muestra todos los enlaces y una
 * píldora que se corre hasta la sección que se está viendo. En el
 * celular muestra solo esa sección y se abre al tocarla.
 */
function setupIsland() {
  var island = document.getElementById("island");
  var toggle = document.getElementById("navToggle");
  var current = document.getElementById("islandCurrent");
  var pill = document.getElementById("navPill");
  if (!island || !toggle) return;

  var links = Array.prototype.slice.call(island.querySelectorAll(".main-nav a"));
  var active = null;

  function setOpen(open) {
    island.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function movePill() {
    if (!active) return;
    pill.style.width = active.offsetWidth + "px";
    pill.style.transform = "translateX(" + active.offsetLeft + "px)";
  }

  function setActive(link) {
    if (!link || link === active) return;
    if (active) active.removeAttribute("aria-current");
    active = link;
    active.setAttribute("aria-current", "true");
    current.textContent = active.textContent;
    movePill();
  }

  toggle.addEventListener("click", function () {
    setOpen(!island.classList.contains("is-open"));
  });

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });

  document.addEventListener("click", function (event) {
    if (!island.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && island.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  setActive(links[0]);
  window.addEventListener("resize", movePill);
  // Con la tipografía ya cargada, el ancho de los enlaces es el definitivo
  var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(function () {
    movePill();
    requestAnimationFrame(function () {
      pill.classList.add("is-ready");
    });
  });

  // La sección actual es la que cruza una línea a 40% del alto de la pantalla
  if (!("IntersectionObserver" in window)) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      setActive(links.filter(function (link) {
        return link.getAttribute("href") === "#" + entry.target.id;
      })[0]);
    });
  }, { rootMargin: "-40% 0px -60% 0px" });

  document.querySelectorAll("main > section[id]").forEach(function (section) {
    observer.observe(section);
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

      // Respaldo: deja el email seleccionado y lo copia a la manera vieja.
      // Si tampoco se puede, queda seleccionado para copiarlo a mano.
      function copySelecting() {
        var range = document.createRange();
        range.selectNodeContents(button.previousElementSibling);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (document.execCommand("copy")) showCopied();
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(showCopied, copySelecting);
      } else {
        copySelecting();
      }
    });
  });
}

/**
 * Corriente en el logo del hero: cada tanto una descarga recorre
 * los cables del SVG y enciende el nodo al que llega.
 * No corre si la persona pidió menos movimiento, ni mientras el
 * hero está fuera de pantalla o la pestaña está oculta.
 */
function setupLogoCurrent() {
  var PAUSE_MIN = 5000; // descanso entre descargas, en ms
  var PAUSE_MAX = 9000;
  var SPEED = 0.55;     // unidades del SVG por ms
  var TAIL = 150;       // largo del tramo encendido
  var CORE = 80;

  var logo = document.getElementById("heroLogo");
  if (!logo || !logo.animate) return;
  if (prefersReducedMotion()) return;

  var SVG_NS = "http://www.w3.org/2000/svg";
  var layer = document.createElementNS(SVG_NS, "g");
  layer.setAttribute("class", "current");

  var nodes = Array.prototype.map.call(logo.querySelectorAll(".nodes circle"), function (circle) {
    var glow = circle.cloneNode();
    layer.appendChild(glow);
    return { x: circle.cx.baseVal.value, y: circle.cy.baseVal.value, glow: glow };
  });

  var wires = Array.prototype.map.call(logo.querySelectorAll(".wires path"), function (path) {
    var length = path.getTotalLength();
    var end = path.getPointAtLength(length);

    function addStroke(className, dash, widthRatio) {
      var stroke = path.cloneNode();
      stroke.setAttribute("class", className);
      stroke.setAttribute("stroke-width", path.getAttribute("stroke-width") * widthRatio);
      stroke.style.strokeDasharray = dash + " " + (length + TAIL);
      layer.appendChild(stroke);
      return { el: stroke, dash: dash };
    }

    return {
      length: length,
      strokes: [addStroke("current-tail", TAIL, 1), addStroke("current-core", CORE, 0.35)],
      node: nodes.filter(function (n) {
        return Math.abs(n.x - end.x) < 3 && Math.abs(n.y - end.y) < 3;
      })[0]
    };
  });

  logo.appendChild(layer);

  function runWire(wire, delay) {
    var travel = wire.length + TAIL;

    wire.strokes.forEach(function (stroke) {
      stroke.el.animate(
        [
          { strokeDashoffset: stroke.dash, visibility: "visible" },
          { strokeDashoffset: stroke.dash - travel, visibility: "visible" }
        ],
        { duration: travel / SPEED, delay: delay }
      );
    });

    if (wire.node) {
      wire.node.glow.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }],
        { duration: 700, delay: delay + wire.length / SPEED - 80, easing: "ease-out" }
      );
    }
  }

  var visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
    }).observe(logo);
  }

  function discharge() {
    if (visible && !document.hidden) {
      wires.forEach(function (wire) {
        runWire(wire, Math.random() * 700);
      });
    }
    setTimeout(discharge, PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN));
  }

  setTimeout(discharge, 1200);
}

/**
 * Tarjetas: aparecen y completan su dibujo una sola vez, la primera
 * vez que se ven. Con movimiento reducido se muestran ya terminadas.
 */
function setupReveal() {
  var cards = document.querySelectorAll("[data-reveal]");

  function show(card) {
    card.classList.add("is-visible");
  }

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    cards.forEach(show);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });

  cards.forEach(function (card) {
    observer.observe(card);
  });
}

/**
 * Grupo de botones donde se puede elegir uno solo. Tocar el elegido
 * lo suelta. onChange recibe el botón elegido, o null.
 */
function setupChoice(group, onChange) {
  var buttons = Array.prototype.slice.call(group.querySelectorAll("button"));

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var wasPressed = button.getAttribute("aria-pressed") === "true";
      buttons.forEach(function (other) {
        other.setAttribute("aria-pressed", other === button && !wasPressed ? "true" : "false");
      });
      onChange(wasPressed ? null : button);
    });
  });
}

/** "¿Qué necesitás?": resalta el servicio que corresponde y lo trae a la vista. */
function setupNeeds() {
  var needs = document.getElementById("needs");
  var services = document.getElementById("services");
  var status = document.getElementById("needsStatus");
  if (!needs || !services) return;

  setupChoice(needs, function (button) {
    var match = button && document.getElementById("servicio-" + button.dataset.need);

    services.classList.toggle("has-match", Boolean(match));
    services.querySelectorAll(".service").forEach(function (service) {
      service.classList.toggle("is-match", service === match);
    });

    status.textContent = match ? "Te sirve: " + match.querySelector("h3").textContent : "";
    if (match) match.scrollIntoView({ block: "nearest" });
  });
}

/** Los 6 pasos: se tocan, se avanza con el botón o con las flechas del teclado. */
function setupSteps() {
  var process = document.getElementById("process");
  var next = document.getElementById("stepNext");
  var current = document.getElementById("stepCurrent");
  if (!process || !next) return;

  var tabs = Array.prototype.slice.call(process.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  });
  var index = 0;

  function goTo(target) {
    index = (target + tabs.length) % tabs.length;
    process.style.setProperty("--step", index + 1);
    current.textContent = index + 1;
    next.textContent = index === tabs.length - 1 ? "Volver al paso 1" : "Siguiente paso";

    tabs.forEach(function (tab, i) {
      tab.setAttribute("aria-selected", i === index ? "true" : "false");
      tab.tabIndex = i === index ? 0 : -1;
      tab.classList.toggle("is-done", i < index);
      panels[i].classList.toggle("is-active", i === index);
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      goTo(i);
    });
    tab.addEventListener("keydown", function (event) {
      var target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      goTo(target);
      tabs[index].focus();
    });
  });

  next.addEventListener("click", function () {
    goTo(index + 1);
  });
}

/** Contacto: el servicio elegido arma el mensaje y los enlaces de WhatsApp. */
function setupWhatsappMessage() {
  var group = document.getElementById("contactServices");
  var preview = document.getElementById("waMessage");
  if (!group || !preview) return;

  function update(button) {
    var message = button
      ? "Hola, GR Devs. Quiero consultar por: " + button.dataset.service + "."
      : "Hola, GR Devs. Quiero hacer una consulta.";

    preview.textContent = message;
    document.querySelectorAll("[data-whatsapp]").forEach(function (link) {
      link.href = "https://wa.me/" + link.dataset.whatsapp + "?text=" + encodeURIComponent(message);
    });
  }

  setupChoice(group, update);
  update(null);
}
