// 1. LISTA DE POSTS (aquí agregas uno por cada post nuevo)
// "archivo" es la ruta desde index.html y blog.html, que están en la carpeta principal:
// por eso lleva "posts/" delante.
const posts = [
	{ titulo: "El viaje que me cambió: Un poco de mi historia", archivo: "posts/post1.html" },
	{ titulo: "¿Cuánto tiempo pasamos en el celular? Entrevista a una estudiante de Enfermería", archivo: "posts/post2.html" },
	{ titulo: "Reino Unido prohibirá las redes sociales a menores de 16 años", archivo: "posts/post3.html" },
	{ titulo: "¿Mirar pornografía es malo?", archivo: "posts/post4.html" },
];

// 2. BUSCAR LOS ELEMENTOS DE LA PÁGINA
const caja = document.getElementById("busqueda");
const lista = document.getElementById("resultados");
const mensaje = document.getElementById("sin-resultados");

// 2b. ¿ESTAMOS DENTRO DE LA CARPETA "posts"?
// Las rutas de la lista están escritas desde la carpeta principal ("posts/post1.html").
// Pero si el lector está en posts/post2.html, esa ruta lo mandaría a "posts/posts/post1.html",
// que no existe. Por eso, si la dirección de la página incluye "/posts/", le ponemos "../"
// delante (subir una carpeta). Si no, no le ponemos nada ("").
const prefijo = window.location.pathname.includes("/posts/") ? "../" : "";

// 3. FUNCIÓN QUE DIBUJA LA LISTA
function mostrarPosts(textoBuscado) {
	lista.innerHTML = "";

	const encontrados = posts.filter(function (post) {
		return post.titulo.toLowerCase().includes(textoBuscado.toLowerCase());
	});

	encontrados.forEach(function (post) {
		const li = document.createElement("li");
		const enlace = document.createElement("a");
		enlace.href = prefijo + post.archivo; // ver el paso 2b
		enlace.textContent = post.titulo;
		li.appendChild(enlace);
		lista.appendChild(li);
	});

	mensaje.hidden = encontrados.length > 0;
}

// 4. FILTRAR AL ESCRIBIR
caja.addEventListener("input", function () {
	if (caja.value.trim() === "") {
		lista.innerHTML = "";
		mensaje.hidden = true;
	} else {
		mostrarPosts(caja.value);
	}
});

// ----------------CONTADOR DE DIASS----------
// ===== CONTADOR DE DÍAS, HORAS, MINUTOS Y SEGUNDOS =====

const elementoDias = document.getElementById("dias");
const elementoTiempo = document.getElementById("tiempo");
const botonIniciar = document.getElementById("iniciar");
const botonReiniciar = document.getElementById("reiniciar");

function dosDigitos(numero) {
	return String(numero).padStart(2, "0");
}

function actualizarContador() {
	if (!elementoDias) return;

	const guardada = localStorage.getItem("fechaInicio");

	if (!guardada) {
		elementoDias.textContent = 0;
		elementoTiempo.textContent = "00:00:00";
		botonIniciar.hidden = false;
		botonReiniciar.hidden = true;
		return;
	}

	const diferencia = new Date() - new Date(guardada);

	const segundosTotales = Math.floor(diferencia / 1000);
	const dias = Math.floor(segundosTotales / 86400);
	const horas = Math.floor((segundosTotales % 86400) / 3600);
	const minutos = Math.floor((segundosTotales % 3600) / 60);
	const segundos = segundosTotales % 60;

	elementoDias.textContent = dias;
	elementoTiempo.textContent = dosDigitos(horas) + ":" + dosDigitos(minutos) + ":" + dosDigitos(segundos);
	botonIniciar.hidden = true;
	botonReiniciar.hidden = false;
}
if (botonIniciar) {
	botonIniciar.addEventListener("click", function () {
		localStorage.setItem("fechaInicio", new Date().toISOString());
		if (!localStorage.getItem("inicioCalendario")) {
			localStorage.setItem("inicioCalendario", clave(new Date()));
		}
		actualizarContador();
		dibujarCalendario();
	});
}

if (botonReiniciar) {
	botonReiniciar.addEventListener("click", function () {
		if (confirm("¿Seguro que quieres reiniciar la racha?")) {
			const lista = leerRecaidas();
			const hoy = clave(new Date());
			if (!lista.includes(hoy)) lista.push(hoy);
			guardarRecaidas(lista);
			localStorage.removeItem("fechaInicio");
			actualizarContador();
			dibujarCalendario();
		}
	});
}

actualizarContador();
setInterval(actualizarContador, 1000); // se actualiza cada segundo

// ===== CALENDARIO DE RACHA =====
const contenedorCal = document.getElementById("cal-dias");
const tituloMes = document.getElementById("cal-mes");
const nombresMeses = [
	"Enero",
	"Febrero",
	"Marzo",
	"Abril",
	"Mayo",
	"Junio",
	"Julio",
	"Agosto",
	"Septiembre",
	"Octubre",
	"Noviembre",
	"Diciembre",
];

let mesVisible = new Date();
mesVisible.setDate(1);

function dd(n) {
	return String(n).padStart(2, "0");
}

// Fecha local en formato "2026-11-23" (sin desfases de zona horaria)
function clave(fecha) {
	return fecha.getFullYear() + "-" + dd(fecha.getMonth() + 1) + "-" + dd(fecha.getDate());
}

function leerRecaidas() {
	try {
		return JSON.parse(localStorage.getItem("recaidas")) || [];
	} catch (e) {
		return [];
	}
}

function guardarRecaidas(lista) {
	localStorage.setItem("recaidas", JSON.stringify(lista));
}

function dibujarCalendario() {
	if (!contenedorCal) return;
	contenedorCal.innerHTML = "";

	const anio = mesVisible.getFullYear();
	const mes = mesVisible.getMonth();
	tituloMes.textContent = nombresMeses[mes] + " " + anio;

	const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7; // lunes = 0
	const diasDelMes = new Date(anio, mes + 1, 0).getDate();
	const recaidas = leerRecaidas();
	const inicio = localStorage.getItem("inicioCalendario");
	const hoy = clave(new Date());

	// Huecos antes del día 1
	for (let i = 0; i < primerDia; i++) {
		contenedorCal.appendChild(document.createElement("div"));
	}

	for (let d = 1; d <= diasDelMes; d++) {
		const k = clave(new Date(anio, mes, d));
		const celda = document.createElement("div");
		celda.className = "dia";
		celda.textContent = d;

		if (recaidas.includes(k)) {
			celda.classList.add("recaida");
		} else if (inicio && k >= inicio && k <= hoy) {
			celda.classList.add("limpio");
		}
		if (k === hoy) celda.classList.add("hoy");
		if (k > hoy) celda.classList.add("futuro");

		celda.addEventListener("click", function () {
			if (k > hoy) return; // no se pueden marcar días futuros
			let lista = leerRecaidas();
			if (lista.includes(k)) {
				lista = lista.filter(function (x) {
					return x !== k;
				});
			} else {
				lista.push(k);
				const ini = localStorage.getItem("inicioCalendario");
				if (!ini || k < ini) localStorage.setItem("inicioCalendario", k);
			}
			guardarRecaidas(lista);
			dibujarCalendario();
		});

		contenedorCal.appendChild(celda);
	}
}

const botonAnt = document.getElementById("cal-ant");
const botonSig = document.getElementById("cal-sig");

if (botonAnt) {
	botonAnt.addEventListener("click", function () {
		mesVisible.setMonth(mesVisible.getMonth() - 1);
		dibujarCalendario();
	});
}

if (botonSig) {
	botonSig.addEventListener("click", function () {
		mesVisible.setMonth(mesVisible.getMonth() + 1);
		dibujarCalendario();
	});
}

dibujarCalendario();

// ===== AVISO DIVULGATIVO =====
const aviso = document.getElementById("aviso");
const botonAviso = document.getElementById("aceptar-aviso");

// Se abre solo al entrar, si el lector todavía no lo aceptó
if (aviso && !localStorage.getItem("avisoAceptado")) {
	aviso.showModal();
}

// Al pulsar "Entendido": se guarda y se cierra
if (botonAviso) {
	botonAviso.addEventListener("click", function () {
		localStorage.setItem("avisoAceptado", "si");
		aviso.close();
	});
}

// ===== MENÚ Y BUSCADOR DEL CELULAR =====
// En el celular, el botón de tres rayas abre el menú y la lupa abre el buscador.
// Solo uno está abierto a la vez. El diseño está en style.css.
const botonMenu = document.querySelector(".boton-menu");
const menuPrincipal = document.getElementById("menu-principal");
const botonBuscar = document.querySelector(".boton-buscar");
const buscador = document.getElementById("buscador");

function cambiarPanel(boton, panel, abrir) {
	panel.classList.toggle("abierto", abrir);
	boton.setAttribute("aria-expanded", String(abrir)); // avisa a los lectores de pantalla
}

if (botonMenu && menuPrincipal && botonBuscar && buscador) {
	botonMenu.addEventListener("click", function () {
		cambiarPanel(botonBuscar, buscador, false);
		cambiarPanel(botonMenu, menuPrincipal, !menuPrincipal.classList.contains("abierto"));
	});

	botonBuscar.addEventListener("click", function () {
		const abrir = !buscador.classList.contains("abierto");
		cambiarPanel(botonMenu, menuPrincipal, false);
		cambiarPanel(botonBuscar, buscador, abrir);
		if (abrir) caja.focus(); // deja el cursor listo para escribir
	});

	// Con la tecla Escape también se cierran
	document.addEventListener("keydown", function (evento) {
		if (evento.key !== "Escape") return;
		if (menuPrincipal.classList.contains("abierto")) {
			cambiarPanel(botonMenu, menuPrincipal, false);
			botonMenu.focus();
		}
		if (buscador.classList.contains("abierto")) {
			cambiarPanel(botonBuscar, buscador, false);
			botonBuscar.focus();
		}
	});
}

// ===== MENÚ PEQUEÑO DE "HERRAMIENTAS" =====
// El navegador ya lo abre y lo cierra al hacer clic en la palabra (es un <details>).
// Aquí solo se cierra también al hacer clic en otra parte o con la tecla Escape.
const submenu = document.querySelector(".submenu");

if (submenu) {
	document.addEventListener("click", function (evento) {
		if (!submenu.contains(evento.target)) submenu.open = false;
	});

	submenu.addEventListener("keydown", function (evento) {
		if (evento.key !== "Escape" || !submenu.open) return;
		submenu.open = false;
		submenu.querySelector("summary").focus();
		evento.stopPropagation(); // en el celular, Escape cierra primero este y luego el menú grande
	});
}
