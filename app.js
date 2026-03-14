const ALMACEN = {
  usuarios: "plataforma_usuarios",
  sesion: "plataforma_sesion",
  carrito: "plataforma_carrito",
  hero: "plataforma_hero"
};

const CURSOS = [
  { id: "curso-js", titulo: "JavaScript Essentials", etiqueta: "Desarrollo", descripcion: "DOM, eventos y lógica para interfaces.", precio: 19, imagen: "img/curso-js.jpg" },
  { id: "curso-ui", titulo: "UI Minimalista", etiqueta: "Diseño", descripcion: "Jerarquía, grilla y sistemas simples.", precio: 18, imagen: "img/curso-ui.jpg" },
  { id: "curso-htmlcss", titulo: "HTML + CSS", etiqueta: "Frontend", descripcion: "Estructura semántica y estilos modernos.", precio: 15, imagen: "img/curso-htmlcss.jpg" },
  { id: "curso-react", titulo: "React Fundamentos", etiqueta: "Framework", descripcion: "Componentes, estado y render.", precio: 25, imagen: "img/curso-react.jpg" },
  { id: "curso-git", titulo: "Git & GitHub", etiqueta: "Herramientas", descripcion: "Commits, ramas y flujo de trabajo.", precio: 12, imagen: "img/curso-git.jpg" },
  { id: "curso-netlify", titulo: "Deploy en Netlify", etiqueta: "Deploy", descripcion: "Publica sitios estáticos correctamente.", precio: 9, imagen: "img/curso-netlify.jpg" }
];

const $ = (s) => document.querySelector(s);

function cargarJSON(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function guardarJSON(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

function normalizarCorreo(correo) {
  return String(correo || "").trim().toLowerCase();
}

function esCorreoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(correo || "").trim());
}

function esClaveValida(clave) {
  return String(clave || "").length >= 4;
}

function hashSimple(texto) {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return `h${h}`;
}

function moneda(n) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "USD" }).format(n);
}

function escaparHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function toast(titulo, mensaje) {
  const cont = $("#toasts");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<p class="toast__titulo">${escaparHTML(titulo)}</p><p class="toast__msg">${escaparHTML(mensaje)}</p>`;
  cont.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

let usuarios = cargarJSON(ALMACEN.usuarios, []);
let sesion = cargarJSON(ALMACEN.sesion, null);
let carrito = cargarJSON(ALMACEN.carrito, []);
let consulta = "";

if (!Array.isArray(usuarios)) usuarios = [];
if (!Array.isArray(carrito)) carrito = [];

const vistaAcceso = $("#vistaAcceso");
const vistaPlataforma = $("#vistaPlataforma");

const tabIniciar = $("#tabIniciar");
const tabRegistrar = $("#tabRegistrar");

const formIniciar = $("#formIniciar");
const correoIniciar = $("#correoIniciar");
const claveIniciar = $("#claveIniciar");
const errorCorreoIniciar = $("#errorCorreoIniciar");
const errorClaveIniciar = $("#errorClaveIniciar");

const formRegistrar = $("#formRegistrar");
const correoRegistrar = $("#correoRegistrar");
const claveRegistrar = $("#claveRegistrar");
const claveRegistrar2 = $("#claveRegistrar2");
const errorCorreoRegistrar = $("#errorCorreoRegistrar");
const errorClaveRegistrar = $("#errorClaveRegistrar");
const errorClaveRegistrar2 = $("#errorClaveRegistrar2");

const btnCerrarSesion = $("#btnCerrarSesion");
const btnAbrirCarrito = $("#btnAbrirCarrito");
const contadorCarrito = $("#contadorCarrito");

const entradaBusqueda = $("#entradaBusqueda");
const btnLimpiarBusqueda = $("#btnLimpiarBusqueda");
const metaResultados = $("#metaResultados");
const rejillaCursos = $("#rejillaCursos");

const datoCursos = $("#datoCursos");
const datoCarrito = $("#datoCarrito");
const datoUsuario = $("#datoUsuario");

const cajonCarrito = $("#cajonCarrito");
const btnCerrarCarrito = $("#btnCerrarCarrito");
const fondoCarrito = $("#fondoCarrito");
const listaCarrito = $("#listaCarrito");
const carritoVacio = $("#carritoVacio");
const metaCarrito = $("#metaCarrito");
const totalCarrito = $("#totalCarrito");
const btnVaciarCarrito = $("#btnVaciarCarrito");
const btnFinalizar = $("#btnFinalizar");

const heroFondo = $("#heroFondo");
const miniaturas = Array.from(document.querySelectorAll("[data-hero]"));

function activarPestana(modo) {
  const esIniciar = modo === "iniciar";
  tabIniciar.classList.toggle("is-activa", esIniciar);
  tabRegistrar.classList.toggle("is-activa", !esIniciar);
  tabIniciar.setAttribute("aria-selected", String(esIniciar));
  tabRegistrar.setAttribute("aria-selected", String(!esIniciar));
  formIniciar.classList.toggle("is-hidden", !esIniciar);
  formRegistrar.classList.toggle("is-hidden", esIniciar);
  limpiarErroresAcceso();
}

function limpiarErroresAcceso() {
  errorCorreoIniciar.textContent = "";
  errorClaveIniciar.textContent = "";
  errorCorreoRegistrar.textContent = "";
  errorClaveRegistrar.textContent = "";
  errorClaveRegistrar2.textContent = "";
}

function existeUsuario(correoNormalizado) {
  return usuarios.some(u => u.correo === correoNormalizado);
}

function iniciarSesion(correo) {
  sesion = { correo: normalizarCorreo(correo), inicio: new Date().toISOString() };
  guardarJSON(ALMACEN.sesion, sesion);
  renderizar();
  toast("Sesión iniciada", sesion.correo);
}

function cerrarSesion() {
  sesion = null;
  localStorage.removeItem(ALMACEN.sesion);
  cerrarCarrito();
  renderizar();
  toast("Sesión cerrada", "OK");
}

function obtenerCursosFiltrados() {
  const q = consulta.trim().toLowerCase();
  if (!q) return CURSOS;
  return CURSOS.filter(c => [c.titulo, c.etiqueta, c.descripcion].some(v => v.toLowerCase().includes(q)));
}

function renderizarCursos() {
  const lista = obtenerCursosFiltrados();
  datoCursos.textContent = String(CURSOS.length);
  metaResultados.textContent = consulta ? `${lista.length} resultado(s) para “${consulta}”.` : "Explora y agrega al carrito.";
  rejillaCursos.innerHTML = "";

  lista.forEach(curso => {
    const esta = carrito.some(i => i.id === curso.id);
    const el = document.createElement("article");
    el.className = "tarjeta";
    el.innerHTML = `
      <div class="tarjeta__imagen" style="background-image:url('${escaparHTML(curso.imagen)}')"></div>
      <div class="tarjeta__cuerpo">
        <span class="tarjeta__etiqueta">${escaparHTML(curso.etiqueta)}</span>
        <h3 class="tarjeta__titulo">${escaparHTML(curso.titulo)}</h3>
        <p class="tarjeta__desc">${escaparHTML(curso.descripcion)}</p>
        <div class="tarjeta__pie">
          <div class="precio">${moneda(curso.precio)}</div>
          <button class="btn btn--fantasma" type="button" data-agregar="${escaparHTML(curso.id)}" ${esta ? "disabled" : ""}>
            ${esta ? "Agregado" : "Agregar"}
          </button>
        </div>
      </div>
    `;
    const btn = el.querySelector("[data-agregar]");
    btn.addEventListener("click", () => agregarAlCarrito(curso.id));
    if (esta) {
      btn.style.opacity = "0.65";
      btn.style.cursor = "not-allowed";
    }
    rejillaCursos.appendChild(el);
  });
}

function guardarCarrito() {
  guardarJSON(ALMACEN.carrito, carrito);
}

function agregarAlCarrito(idCurso) {
  if (!sesion) {
    toast("Acceso requerido", "Inicia sesión");
    return;
  }
  if (carrito.some(i => i.id === idCurso)) return;
  carrito.push({ id: idCurso });
  guardarCarrito();
  renderizar();
  toast("Agregado", "Curso en carrito");
}

function quitarDelCarrito(idCurso) {
  carrito = carrito.filter(i => i.id !== idCurso);
  guardarCarrito();
  renderizar();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  renderizar();
}

function detalleCarrito() {
  return carrito.map(i => CURSOS.find(c => c.id === i.id)).filter(Boolean);
}

function totalCarritoNumero() {
  return detalleCarrito().reduce((s, c) => s + c.precio, 0);
}

function renderizarCarrito() {
  const items = detalleCarrito();
  contadorCarrito.textContent = String(items.length);
  datoCarrito.textContent = String(items.length);

  metaCarrito.textContent = `${items.length} item(s)`;
  totalCarrito.textContent = moneda(totalCarritoNumero());

  if (items.length === 0) {
    carritoVacio.classList.remove("is-hidden");
    listaCarrito.innerHTML = "";
    return;
  }

  carritoVacio.classList.add("is-hidden");
  listaCarrito.innerHTML = "";

  items.forEach(c => {
    const fila = document.createElement("div");
    fila.className = "item-carrito";
    fila.innerHTML = `
      <div class="item-carrito__img" style="background-image:url('${escaparHTML(c.imagen)}')"></div>
      <div>
        <p class="item-carrito__titulo">${escaparHTML(c.titulo)}</p>
        <p class="item-carrito__meta">${escaparHTML(c.etiqueta)}</p>
      </div>
      <div class="item-carrito__der">
        <div class="item-carrito__precio">${moneda(c.precio)}</div>
        <button class="boton-quitar" type="button" data-quitar="${escaparHTML(c.id)}">Quitar</button>
      </div>
    `;
    fila.querySelector("[data-quitar]").addEventListener("click", () => quitarDelCarrito(c.id));
    listaCarrito.appendChild(fila);
  });
}

function abrirCarrito() {
  if (!sesion) {
    toast("Acceso requerido", "Inicia sesión");
    return;
  }
  cajonCarrito.classList.remove("is-hidden");
  document.body.style.overflow = "hidden";
  renderizarCarrito();
}

function cerrarCarrito() {
  cajonCarrito.classList.add("is-hidden");
  document.body.style.overflow = "";
}

function renderizarHero() {
  const guardada = cargarJSON(ALMACEN.hero, null);
  const ruta = guardada?.imagen || "img/hero-1.jpg";
  heroFondo.style.backgroundImage = `url('${ruta}')`;

  miniaturas.forEach(b => {
    const img = b.getAttribute("data-hero");
    b.classList.toggle("is-activa", img === ruta);
    b.style.backgroundImage = `url('${img}')`;
    b.style.backgroundSize = "cover";
    b.style.backgroundPosition = "center";
  });
}

function cambiarHero(imagen) {
  guardarJSON(ALMACEN.hero, { imagen });
  renderizarHero();
}

function renderizarVisibilidad() {
  const logueado = !!sesion;
  vistaAcceso.classList.toggle("is-hidden", logueado);
  vistaPlataforma.classList.toggle("is-hidden", !logueado);
  btnCerrarSesion.classList.toggle("is-hidden", !logueado);
}

function renderizarUsuario() {
  datoUsuario.textContent = sesion?.correo ? sesion.correo.split("@")[0] : "—";
}

function renderizar() {
  renderizarVisibilidad();
  renderizarHero();
  if (!sesion) return;
  renderizarUsuario();
  renderizarCursos();
  renderizarCarrito();
}

tabIniciar.addEventListener("click", () => activarPestana("iniciar"));
tabRegistrar.addEventListener("click", () => activarPestana("registrar"));

formRegistrar.addEventListener("submit", (e) => {
  e.preventDefault();
  limpiarErroresAcceso();

  const correo = normalizarCorreo(correoRegistrar.value);
  const clave = claveRegistrar.value;
  const clave2 = claveRegistrar2.value;

  let ok = true;

  if (!correo || !esCorreoValido(correo)) {
    errorCorreoRegistrar.textContent = "Email inválido.";
    ok = false;
  } else if (existeUsuario(correo)) {
    errorCorreoRegistrar.textContent = "Email ya registrado.";
    ok = false;
  }

  if (!esClaveValida(clave)) {
    errorClaveRegistrar.textContent = "Mínimo 4 caracteres.";
    ok = false;
  }

  if (!clave2 || clave !== clave2) {
    errorClaveRegistrar2.textContent = "No coincide.";
    ok = false;
  }

  if (!ok) return;

  usuarios.push({ correo, claveHash: hashSimple(clave), creado: new Date().toISOString() });
  guardarJSON(ALMACEN.usuarios, usuarios);

  correoRegistrar.value = "";
  claveRegistrar.value = "";
  claveRegistrar2.value = "";

  activarPestana("iniciar");
  correoIniciar.value = correo;
  claveIniciar.value = "";
  toast("Cuenta creada", "OK");
});

formIniciar.addEventListener("submit", (e) => {
  e.preventDefault();
  limpiarErroresAcceso();

  const correo = normalizarCorreo(correoIniciar.value);
  const clave = claveIniciar.value;

  let ok = true;

  if (!correo || !esCorreoValido(correo)) {
    errorCorreoIniciar.textContent = "Email inválido.";
    ok = false;
  }

  if (!clave) {
    errorClaveIniciar.textContent = "Contraseña obligatoria.";
    ok = false;
  }

  if (!ok) return;

  const u = usuarios.find(x => x.correo === correo);
  if (!u) {
    errorCorreoIniciar.textContent = "Usuario no encontrado.";
    return;
  }
  if (u.claveHash !== hashSimple(clave)) {
    errorClaveIniciar.textContent = "Contraseña incorrecta.";
    return;
  }

  iniciarSesion(correo);
});

btnCerrarSesion.addEventListener("click", cerrarSesion);
btnAbrirCarrito.addEventListener("click", abrirCarrito);
btnCerrarCarrito.addEventListener("click", cerrarCarrito);
fondoCarrito.addEventListener("click", cerrarCarrito);

btnVaciarCarrito.addEventListener("click", () => {
  if (carrito.length === 0) return;
  vaciarCarrito();
  toast("Carrito", "Vaciado");
});

btnFinalizar.addEventListener("click", () => {
  if (carrito.length === 0) return;
  const total = totalCarritoNumero();
  vaciarCarrito();
  cerrarCarrito();
  toast("Finalizado", `Total: ${moneda(total)}`);
});

entradaBusqueda.addEventListener("input", (e) => {
  consulta = e.target.value;
  renderizarCursos();
});

btnLimpiarBusqueda.addEventListener("click", () => {
  consulta = "";
  entradaBusqueda.value = "";
  renderizarCursos();
});

miniaturas.forEach(btn => btn.addEventListener("click", () => cambiarHero(btn.getAttribute("data-hero"))));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !cajonCarrito.classList.contains("is-hidden")) cerrarCarrito();
});

(function iniciar() {
  activarPestana("iniciar");
  renderizar();
})();