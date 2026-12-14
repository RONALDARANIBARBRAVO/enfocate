/* ==========================================================
   FONDO: trabaja en silencio, sin ventanas.
   Le dice al navegador qué sitios desviar a la pantalla de pausa,
   según la lista, el horario y las pausas que la persona pidió.
   ========================================================== */

// En Chrome y Edge este archivo corre como "service worker" y carga comun.js así.
// En Firefox, comun.js ya viene cargado desde el manifest.
if (typeof importScripts === "function") importScripts("comun.js");

const PANTALLA_DE_PAUSA = chrome.runtime.getURL("pantallas/pausa.html");

/* Rehace las reglas de bloqueo desde cero cada vez que algo cambia.
   Las actualizaciones van en fila, una tras otra, para que no se pisen. */
let fila = Promise.resolve();
function actualizarReglas() {
	fila = fila.then(rehacerReglas).catch((error) => console.error("Enfócate:", error));
	return fila;
}

async function rehacerReglas() {
	const ajustes = await leerAjustes();
	const pausas = await leerPausas();
	await chrome.storage.local.set({ pausas }); // limpia las pausas que ya vencieron

	const activo = enHorario(ajustes.horario);
	const bloqueados = activo ? ajustes.sitios.filter((d) => !pausas[d]) : [];

	// Una regla por sitio: si la pestaña va a ese dominio (o a un subdominio),
	// el navegador la manda a la pantalla de pausa con la dirección original tras el "#".
	const reglas = bloqueados.map((dominio, i) => ({
		id: i + 1,
		priority: 1,
		action: {
			type: "redirect",
			redirect: { regexSubstitution: PANTALLA_DE_PAUSA + "#\\0" },
		},
		condition: {
			regexFilter: "^.*$",
			requestDomains: [dominio],
			resourceTypes: ["main_frame"],
		},
	}));

	const anteriores = await chrome.declarativeNetRequest.getDynamicRules();
	await chrome.declarativeNetRequest.updateDynamicRules({
		removeRuleIds: anteriores.map((r) => r.id),
		addRules: reglas,
	});

	await llevarPestanasAbiertasALaPausa(bloqueados);
	await programarSiguienteRevision(pausas);
}

/* Las pestañas que ya estaban abiertas en un sitio bloqueado también pasan a la pausa */
async function llevarPestanasAbiertasALaPausa(bloqueados) {
	if (!bloqueados.length) return;
	const pestanas = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
	for (const pestana of pestanas) {
		if (pestana.url && sitioDeLaLista(pestana.url, bloqueados)) {
			chrome.tabs.update(pestana.id, { url: PANTALLA_DE_PAUSA + "#" + pestana.url });
		}
	}
}

/* Revisa cada minuto (por el horario) y justo cuando termina una pausa */
async function programarSiguienteRevision(pausas) {
	chrome.alarms.create("revisar", { periodInMinutes: 1 });
	const proxima = Math.min(...Object.values(pausas));
	if (Number.isFinite(proxima)) chrome.alarms.create("fin-de-pausa", { when: proxima + 500 });
	else chrome.alarms.clear("fin-de-pausa");
}

/* Mensajes que llegan desde la pantalla de pausa y la ventanita */
chrome.runtime.onMessage.addListener((mensaje, _remitente, responder) => {
	(async () => {
		if (mensaje.tipo === "pausar") {
			const pausas = await leerPausas();
			const minutos = Math.max(1, Math.min(60, Number(mensaje.minutos) || 10));
			pausas[mensaje.dominio] = Date.now() + minutos * 60 * 1000;
			await chrome.storage.local.set({ pausas });
			await actualizarReglas();
		} else if (mensaje.tipo === "terminar-pausa") {
			const pausas = await leerPausas();
			delete pausas[mensaje.dominio];
			await chrome.storage.local.set({ pausas });
			await actualizarReglas();
		}
		responder({ listo: true });
	})();
	return true; // la respuesta llega después (es asíncrona)
});

chrome.runtime.onInstalled.addListener(async (detalles) => {
	await actualizarReglas();
	if (detalles.reason === "install") chrome.runtime.openOptionsPage();
});
chrome.runtime.onStartup.addListener(() => actualizarReglas());
chrome.alarms.onAlarm.addListener(() => actualizarReglas());
chrome.storage.onChanged.addListener((cambios, zona) => {
	if (zona === "sync" && cambios.ajustes) actualizarReglas();
});
