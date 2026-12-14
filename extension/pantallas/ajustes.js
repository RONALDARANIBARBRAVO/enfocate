/* AJUSTES: cada cambio se guarda al instante, sin botón de "Guardar" */

const $ = (id) => document.getElementById(id);
let ajustes;

async function empezar() {
	ajustes = await leerAjustes();
	pintarSitios();
	pintarHorario();
	$("espera").value = String(ajustes.pausa.espera);
	$("minutos").value = String(ajustes.pausa.minutos);
}

/* Guarda y muestra un "Guardado" discreto por unos segundos */
let temporizador;
async function guardar() {
	await guardarAjustes(ajustes);
	$("guardado").textContent = "Guardado.";
	clearTimeout(temporizador);
	temporizador = setTimeout(() => ($("guardado").textContent = ""), 2000);
}

/* ----- 1. Sitios ----- */
function pintarSitios() {
	const lista = $("lista-sitios");
	lista.innerHTML = "";
	for (const dominio of ajustes.sitios) {
		const li = document.createElement("li");
		const nombre = document.createElement("span");
		nombre.textContent = dominio;
		const quitar = document.createElement("button");
		quitar.className = "enlace";
		quitar.textContent = "Quitar";
		quitar.setAttribute("aria-label", `Quitar ${dominio}`);
		quitar.addEventListener("click", () => {
			ajustes.sitios = ajustes.sitios.filter((d) => d !== dominio);
			pintarSitios();
			guardar();
		});
		li.append(nombre, quitar);
		lista.append(li);
	}
	$("lista-vacia").classList.toggle("oculto", ajustes.sitios.length > 0);

	const sugerencias = $("sugerencias");
	sugerencias.innerHTML = "";
	for (const dominio of SUGERENCIAS.filter((d) => !ajustes.sitios.includes(d))) {
		const b = document.createElement("button");
		b.className = "sugerencia";
		b.textContent = "+ " + dominio;
		b.addEventListener("click", () => agregar(dominio));
		sugerencias.append(b);
	}
}

function agregar(texto) {
	const dominio = limpiarDominio(texto);
	const aviso = $("aviso-sitio");
	if (!dominio) {
		aviso.textContent = "Escribe un sitio como instagram.com";
		return false;
	}
	if (ajustes.sitios.includes(dominio)) {
		aviso.textContent = `${dominio} ya está en tu lista.`;
		return false;
	}
	aviso.textContent = "";
	ajustes.sitios.push(dominio);
	pintarSitios();
	guardar();
	return true;
}

$("formulario-sitio").addEventListener("submit", (evento) => {
	evento.preventDefault();
	if (agregar($("nuevo-sitio").value)) $("nuevo-sitio").value = "";
});

/* ----- 2. Horario ----- */
function pintarHorario() {
	const h = ajustes.horario;
	document.querySelector(`input[name="modo"][value="${h.modo}"]`).checked = true;
	$("horario").classList.toggle("apagado", h.modo !== "horario");
	$("desde").value = h.desde;
	$("hasta").value = h.hasta;

	const dias = $("dias");
	dias.innerHTML = "";
	// Lunes primero, domingo al final
	for (const d of [1, 2, 3, 4, 5, 6, 0]) {
		const etiqueta = document.createElement("label");
		etiqueta.className = "dia";
		const casilla = document.createElement("input");
		casilla.type = "checkbox";
		casilla.checked = h.dias.includes(d);
		casilla.addEventListener("change", () => {
			h.dias = casilla.checked ? [...h.dias, d] : h.dias.filter((x) => x !== d);
			guardar();
		});
		etiqueta.append(casilla, NOMBRES_DIAS[d]);
		dias.append(etiqueta);
	}
}

for (const radio of document.querySelectorAll('input[name="modo"]')) {
	radio.addEventListener("change", () => {
		ajustes.horario.modo = radio.value;
		$("horario").classList.toggle("apagado", radio.value !== "horario");
		guardar();
	});
}
for (const id of ["desde", "hasta"]) {
	$(id).addEventListener("change", () => {
		if (!$(id).value) return;
		ajustes.horario[id] = $(id).value;
		guardar();
	});
}

/* ----- 3. Pausa consciente ----- */
for (const id of ["espera", "minutos"]) {
	$(id).addEventListener("change", () => {
		ajustes.pausa[id] = Number($(id).value);
		guardar();
	});
}

empezar();
