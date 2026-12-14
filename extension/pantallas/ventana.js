/* VENTANITA: estado del enfoque y atajo para pausar el sitio que tienes abierto */

const $ = (id) => document.getElementById(id);

function hora(ms) {
	return new Date(ms).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
}

async function pintar() {
	const ajustes = await leerAjustes();
	const pausas = await leerPausas();
	const { intenciones = {} } = await chrome.storage.local.get("intenciones");
	const activo = enHorario(ajustes.horario);

	// Estado general
	$("estado").classList.toggle("descanso", !activo);
	if (!ajustes.sitios.length) $("estado-texto").textContent = "Aún no has elegido sitios";
	else if (activo) $("estado-texto").textContent = "Tu enfoque está activo";
	else $("estado-texto").textContent = "Fuera de tu horario de enfoque";

	const n = ajustes.sitios.length;
	$("resumen").textContent = n ? `Tienes ${n} ${n === 1 ? "sitio" : "sitios"} en tu lista.` : "";
	const regresos = await leerRegresosDeHoy();
	$("regresos").textContent = regresos
		? `Hoy volviste a lo importante ${regresos} ${regresos === 1 ? "vez" : "veces"}.`
		: "";

	// El sitio de la pestaña actual
	const [pestana] = await chrome.tabs.query({ active: true, currentWindow: true });
	const url = pestana && pestana.url;
	if (!url || !/^https?:/.test(url)) return;
	const dominioActual = limpiarDominio(url);
	const enLista = sitioDeLaLista(url, ajustes.sitios);
	$("sitio-actual").classList.remove("oculto");
	$("pausar-sitio").classList.toggle("oculto", !!enLista);
	$("terminar-pausa").classList.add("oculto");
	$("sitio-detalle").classList.add("oculto");

	if (!enLista) {
		$("sitio-texto").innerHTML = "";
		$("sitio-texto").append("Estás en ", negrita(dominioActual), ".");
		$("pausar-sitio").onclick = async () => {
			ajustes.sitios.push(dominioActual);
			await guardarAjustes(ajustes);
			setTimeout(pintar, 300);
		};
		return;
	}

	$("sitio-texto").innerHTML = "";
	$("sitio-texto").append(negrita(enLista), " está en tu lista.");
	if (pausas[enLista]) {
		const detalle = [`Tu pausa para entrar termina a las ${hora(pausas[enLista])}.`];
		if (intenciones[enLista]) detalle.push(`Entraste para: "${intenciones[enLista]}".`);
		$("sitio-detalle").textContent = detalle.join(" ");
		$("sitio-detalle").classList.remove("oculto");
		$("terminar-pausa").classList.remove("oculto");
		$("terminar-pausa").onclick = async () => {
			await chrome.runtime.sendMessage({ tipo: "terminar-pausa", dominio: enLista });
			window.close();
		};
	}
}

function negrita(texto) {
	const b = document.createElement("strong");
	b.textContent = texto;
	return b;
}

$("abrir-ajustes").addEventListener("click", () => {
	chrome.runtime.openOptionsPage();
	window.close();
});

pintar();
