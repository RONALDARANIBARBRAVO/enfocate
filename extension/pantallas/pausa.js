/* PANTALLA DE PAUSA: lo que pasa cuando alguien entra a un sitio de su lista */

/* La dirección que la persona quería abrir viene después del "#".
   Solo se aceptan páginas web normales (http o https). */
const direccionOriginal = (() => {
	let texto = location.hash.slice(1);
	try {
		texto = decodeURI(texto);
	} catch {}
	return /^https?:\/\//i.test(texto) ? texto : "";
})();
const $ = (id) => document.getElementById(id);

let ajustes;
let dominio = "";

async function empezar() {
	ajustes = await leerAjustes();
	dominio = sitioDeLaLista(direccionOriginal, ajustes.sitios);
	if (dominio) $("sitio").textContent = dominio;
	if (!dominio) $("quiero-entrar").classList.add("oculto");

	if (ajustes.horario.modo === "horario") $("hasta").textContent = ` hasta las ${ajustes.horario.hasta}`;

	$("entrar").textContent = `Entrar por ${ajustes.pausa.minutos} minutos`;
	mostrarRegresos(await leerRegresosDeHoy());
	respirarConTexto();
}

/* El texto del círculo acompaña la animación: 4 s "Inhala", 4 s "Exhala" */
function respirarConTexto() {
	const texto = $("respiracion-texto");
	let inhalando = true;
	setInterval(() => {
		inhalando = !inhalando;
		texto.textContent = inhalando ? "Inhala" : "Exhala";
	}, 4000);
}

function mostrarRegresos(cuantos) {
	if (cuantos === 1) $("regresos").textContent = "Hoy ya volviste a lo importante 1 vez.";
	else if (cuantos > 1) $("regresos").textContent = `Hoy ya volviste a lo importante ${cuantos} veces.`;
}

function mostrarPaso(paso) {
	for (const id of ["paso-inicio", "paso-intencion", "paso-regreso"]) {
		$(id).classList.toggle("oculto", id !== paso);
	}
}

/* "Volver a lo importante": cuenta el regreso y cierra la pestaña si hay otras abiertas */
async function volver() {
	mostrarRegresos(await sumarRegreso());
	mostrarPaso("paso-regreso");
	const actual = await chrome.tabs.getCurrent();
	const enLaVentana = await chrome.tabs.query({ windowId: actual.windowId });
	if (enLaVentana.length > 1) setTimeout(() => chrome.tabs.remove(actual.id), 1800);
}

/* "Necesito entrar un momento": unos segundos de respiración antes de poder entrar.
   La cuenta solo avanza mientras la pestaña está a la vista. */
function pausaConsciente() {
	mostrarPaso("paso-intencion");
	$("intencion").focus();
	let quedan = ajustes.pausa.espera;
	const cuenta = $("cuenta");
	const boton = $("entrar");
	const pintar = () => {
		cuenta.textContent = quedan > 0 ? `Respira con el círculo. Podrás entrar en ${quedan} s.` : "Cuando quieras.";
	};
	pintar();
	const reloj = setInterval(() => {
		if (document.hidden) return;
		quedan -= 1;
		pintar();
		if (quedan <= 0) {
			clearInterval(reloj);
			boton.disabled = false;
		}
	}, 1000);
}

async function entrar() {
	$("entrar").disabled = true;
	const intencion = $("intencion").value.trim();
	if (intencion) {
		const { intenciones = {} } = await chrome.storage.local.get("intenciones");
		intenciones[dominio] = intencion;
		await chrome.storage.local.set({ intenciones });
	}
	await chrome.runtime.sendMessage({ tipo: "pausar", dominio, minutos: ajustes.pausa.minutos });
	location.replace(direccionOriginal);
}

$("volver").addEventListener("click", volver);
$("mejor-no").addEventListener("click", volver);
$("quiero-entrar").addEventListener("click", pausaConsciente);
$("entrar").addEventListener("click", entrar);

empezar();
