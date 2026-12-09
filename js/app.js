document.addEventListener("DOMContentLoaded", () => {
  iniciarMenu();
  iniciarTarjetas();
  iniciarCarrusel();
  iniciarCotizador();
  iniciarFormulario();
  iniciarTema();
  document.getElementById("anio").textContent = new Date().getFullYear();
});

function iniciarMenu() {
  const boton = document.getElementById("menuBoton");
  const nav = document.getElementById("menuNav");
  const enlaces = document.querySelectorAll(".nav__enlace");

  boton.addEventListener("click", () => {
    const abierto = nav.classList.toggle("abierto");
    boton.classList.toggle("abierto", abierto);
    boton.setAttribute("aria-expanded", abierto);
    boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });

  enlaces.forEach((enlace) => {
    enlace.addEventListener("click", () => {
      nav.classList.remove("abierto");
      boton.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      boton.setAttribute("aria-label", "Abrir menú");
    });
  });
}

function iniciarTarjetas() {
  const tarjetas = document.querySelectorAll(".flip");

  tarjetas.forEach((tarjeta) => {
    const voltear = () => {
      const volteada = tarjeta.classList.toggle("volteada");
      tarjeta.setAttribute("aria-pressed", volteada);
    };

    tarjeta.addEventListener("click", voltear);

    tarjeta.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        voltear();
      }
    });
  });
}

function iniciarCarrusel() {
  const carrusel = document.querySelector(".carrusel__ventana");
  const pista = document.querySelector(".carrusel__pista");
  if (!carrusel || !pista) return;

  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducirMovimiento) return;

  const originales = Array.from(pista.children);

  while (pista.scrollWidth < carrusel.offsetWidth) {
    originales.forEach((marca) => {
      const copia = marca.cloneNode(true);
      copia.setAttribute("aria-hidden", "true");
      pista.appendChild(copia);
    });
  }

  Array.from(pista.children).forEach((marca) => {
    const copia = marca.cloneNode(true);
    copia.setAttribute("aria-hidden", "true");
    pista.appendChild(copia);
  });

  const segundos = pista.children.length * 2.5;
  pista.style.setProperty("--duracion", `${segundos}s`);
}

function iniciarCotizador() {
  const contenedor = document.querySelector(".cotizador");
  const boton = document.getElementById("cotizadorBoton");
  const panel = document.getElementById("cotizadorPanel");
  const cerrar = document.getElementById("cotizadorCerrar");
  const abridores = document.querySelectorAll("[data-abrir-cotizador]");

  function abrir() {
    panel.hidden = false;
    contenedor.classList.add("abierto");
    boton.setAttribute("aria-expanded", "true");
    document.getElementById("nombre").focus();
  }

  function cerrarPanel() {
    panel.hidden = true;
    contenedor.classList.remove("abierto");
    boton.setAttribute("aria-expanded", "false");
  }

  boton.addEventListener("click", () => {
    panel.hidden ? abrir() : cerrarPanel();
  });

  cerrar.addEventListener("click", () => {
    cerrarPanel();
    boton.focus();
  });

  abridores.forEach((abridor) => abridor.addEventListener("click", abrir));

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !panel.hidden) {
      cerrarPanel();
      boton.focus();
    }
  });

  document.addEventListener("click", (evento) => {
    const clicFuera = !contenedor.contains(evento.target) && !evento.target.closest("[data-abrir-cotizador]");
    if (!panel.hidden && clicFuera) cerrarPanel();
  });
}

function iniciarFormulario() {
  const formulario = document.getElementById("formulario");
  const exito = document.getElementById("mensajeExito");

  const reglas = {
    nombre: (valor) => {
      if (valor === "") return "Escribe tu nombre.";
      if (valor.length < 3) return "El nombre debe tener al menos 3 letras.";
      if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(valor)) return "El nombre solo puede llevar letras.";
      return "";
    },
    correo: (valor) => {
      if (valor === "") return "Escribe tu correo electrónico.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "El correo no tiene un formato válido.";
      return "";
    },
    telefono: (valor) => {
      if (valor === "") return "Escribe tu número de teléfono.";
      if (!/^\d{4}-?\d{4}$/.test(valor)) return "Usa 8 dígitos, por ejemplo 9999-9999.";
      return "";
    },
    servicio: (valor) => (valor === "" ? "Selecciona un servicio." : ""),
    mensaje: (valor) => {
      if (valor === "") return "Cuéntanos qué necesitas.";
      if (valor.length < 10) return "El mensaje debe tener al menos 10 caracteres.";
      return "";
    },
  };

  function validarCampo(nombreCampo) {
    const campo = document.getElementById(nombreCampo);
    const error = reglas[nombreCampo](campo.value.trim());
    document.getElementById(`error-${nombreCampo}`).textContent = error;
    campo.parentElement.classList.toggle("invalido", error !== "");
    return error === "";
  }

  Object.keys(reglas).forEach((nombreCampo) => {
    document.getElementById(nombreCampo).addEventListener("blur", () => validarCampo(nombreCampo));
  });

  const CORREO_AVIVA = "avivastudio6@gmail.com";
  const botonEnviar = formulario.querySelector('button[type="submit"]');

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    exito.textContent = "";
    exito.classList.remove("formulario__exito--error");

    const resultados = Object.keys(reglas).map(validarCampo);
    const todoValido = resultados.every(Boolean);

    if (!todoValido) {
      formulario.querySelector(".invalido input, .invalido select, .invalido textarea").focus();
      return;
    }

    const datos = {
      nombre: document.getElementById("nombre").value.trim(),
      email: document.getElementById("correo").value.trim(),
      telefono: document.getElementById("telefono").value.trim(),
      servicio: document.getElementById("servicio").value,
      mensaje: document.getElementById("mensaje").value.trim(),
    };
    const primerNombre = datos.nombre.split(" ")[0];

    botonEnviar.disabled = true;
    botonEnviar.textContent = "Enviando...";

    try {
      const respuesta = await fetch(`https://formsubmit.co/ajax/${CORREO_AVIVA}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Nombre: datos.nombre,
          email: datos.email,
          Teléfono: datos.telefono,
          Servicio: datos.servicio,
          Mensaje: datos.mensaje,
          _subject: `Nueva cotización: ${datos.servicio} — ${datos.nombre}`,
          _template: "table",
          _captcha: "false",
          _autoresponse: `Hola ${primerNombre}, recibimos tu solicitud de cotización de "${datos.servicio}". Pronto nos pondremos en contacto contigo. ¡Gracias por confiar en Aviva Studio!`,
        }),
      });

      if (!respuesta.ok) throw new Error("Error al enviar");

      exito.textContent = `¡Gracias, ${primerNombre}! Recibimos tu solicitud. Te enviamos un correo de confirmación y pronto nos pondremos en contacto contigo.`;
      formulario.reset();
    } catch (error) {
      exito.classList.add("formulario__exito--error");
      exito.innerHTML = `No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por <a href="https://wa.me/50489644451" target="_blank" rel="noopener">WhatsApp</a>.`;
    } finally {
      botonEnviar.disabled = false;
      botonEnviar.textContent = "Enviar mensaje";
    }
  });
}

function iniciarTema() {
  const boton = document.getElementById("temaBoton");
  const CLAVE = "aviva-tema";

  function aplicarTema(tema) {
    const oscuro = tema === "oscuro";
    document.body.classList.toggle("oscuro", oscuro);
    boton.textContent = oscuro ? "☀️" : "🌙";
    boton.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
  }

  let guardado = null;
  try {
    guardado = localStorage.getItem(CLAVE);
  } catch (e) {
    guardado = null;
  }
  aplicarTema(guardado || "claro");

  boton.addEventListener("click", () => {
    const nuevo = document.body.classList.contains("oscuro") ? "claro" : "oscuro";
    aplicarTema(nuevo);
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch (e) {}
  });
}