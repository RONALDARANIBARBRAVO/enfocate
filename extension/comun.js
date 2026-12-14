/* ==========================================================
   COMÚN: datos y funciones que usan todas las partes de la extensión
   (el fondo, la ventanita, los ajustes y la pantalla de pausa).
   ========================================================== */

/* Ajustes de fábrica: lo que tiene la extensión recién instalada */
const AJUSTES_INICIALES = {
	sitios: [], // dominios que la persona eligió pausar, p. ej. "instagram.com"
	horario: {
		modo: "siempre", // "siempre" o "horario"
		dias: [1, 2, 3, 4, 5], // 0 = domingo ... 6 = sábado
		desde: "09:00",
		hasta: "18:00",
	},
	pausa: {
		espera: 20, // segundos para respirar antes de poder entrar
		minutos: 10, // cuánto dura el permiso para entrar
	},
};

/* Sitios que se sugieren con un clic en los ajustes */
const SUGERENCIAS = ["instagram.com", "tiktok.com", "youtube.com", "facebook.com", "x.com", "reddit.com"];

/* Lee los ajustes guardados (se sincronizan entre los navegadores de la persona) */
async function leerAjustes() {
	const guardado = await chrome.storage.sync.get("ajustes");
	const a = guardado.ajustes || {};
	return {
		sitios: Array.isArray(a.sitios) ? a.sitios : [],
		horario: { ...AJUSTES_INICIALES.horario, ...(a.horario || {}) },
		pausa: { ...AJUSTES_INICIALES.pausa, ...(a.pausa || {}) },
	};
}

async function guardarAjustes(ajustes) {
	await chrome.storage.sync.set({ ajustes });
}

/* Pausas activas: { "instagram.com": momentoEnQueTermina } (solo en este navegador) */
async function leerPausas() {
	const { pausas = {} } = await chrome.storage.local.get("pausas");
	const ahora = Date.now();
	const vigentes = {};
	for (const [dominio, hasta] of Object.entries(pausas)) {
		if (hasta > ahora) vigentes[dominio] = hasta;
	}
	return vigentes;
}

/* Convierte lo que escriba la persona en un dominio limpio.
   "https://www.Instagram.com/reels/" -> "instagram.com" */
function limpiarDominio(texto) {
	let t = String(texto || "")
		.trim()
		.toLowerCase();
	if (!t) return "";
	if (!/^[a-z]+:\/\//.test(t)) t = "https://" + t;
	try {
		let host = new URL(t).hostname;
		host = host.replace(/^www\./, "").replace(/\.$/, "");
		// Debe parecer un dominio de verdad: letras, números, guiones y al menos un punto
		if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) && !/^xn--/.test(host)) return "";
		return host;
	} catch {
		return "";
	}
}

/* Devuelve el dominio de la lista que corresponde a una dirección
   (m.youtube.com coincide con youtube.com), o "" si no está en la lista */
function sitioDeLaLista(url, sitios) {
	let host;
	try {
		host = new URL(url).hostname.toLowerCase().replace(/\.$/, "");
	} catch {
		return "";
	}
	return sitios.find((d) => host === d || host.endsWith("." + d)) || "";
}

/* ¿Estamos ahora dentro del horario de enfoque? */
function enHorario(horario, fecha = new Date()) {
	if (horario.modo !== "horario") return true;
	const minutos = (hhmm) => {
		const [h, m] = hhmm.split(":").map(Number);
		return h * 60 + m;
	};
	const ahora = fecha.getHours() * 60 + fecha.getMinutes();
	const desde = minutos(horario.desde);
	const hasta = minutos(horario.hasta);
	const hoy = fecha.getDay();
	const ayer = (hoy + 6) % 7;
	if (desde === hasta) return horario.dias.includes(hoy); // todo el día
	if (desde < hasta) return horario.dias.includes(hoy) && ahora >= desde && ahora < hasta;
	// Horario que cruza la medianoche, p. ej. 22:00 a 06:00
	return (horario.dias.includes(hoy) && ahora >= desde) || (horario.dias.includes(ayer) && ahora < hasta);
}

/* Fecha de hoy como "2026-12-14", para contar los regresos del día */
function hoyComoTexto() {
	const f = new Date();
	return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
}

async function leerRegresosDeHoy() {
	const { regresos } = await chrome.storage.local.get("regresos");
	return regresos && regresos.fecha === hoyComoTexto() ? regresos.cuantos : 0;
}

async function sumarRegreso() {
	const cuantos = (await leerRegresosDeHoy()) + 1;
	await chrome.storage.local.set({ regresos: { fecha: hoyComoTexto(), cuantos } });
	return cuantos;
}

const NOMBRES_DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
