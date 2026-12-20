// BOTONES PARA COMPARTIR UN ARTÍCULO (se usa en los posts)
// En la computadora: WhatsApp, X y "Copiar enlace".
// En el celular: un solo botón "Compartir" que abre el menú del propio teléfono
// (el mismo que sale al compartir una foto), con todas las apps que la persona tenga.

const cajaCompartir = document.querySelector(".compartir");

if (cajaCompartir) {
	// La dirección "oficial" del artículo (la de <link rel="canonical">). Si no existe, la de la barra.
	const canonico = document.querySelector('link[rel="canonical"]');
	const enlace = canonico ? canonico.href : window.location.href;
	const tituloMeta = document.querySelector('meta[property="og:title"]');
	const titulo = tituloMeta ? tituloMeta.content : document.title;

	const botonCopiar = cajaCompartir.querySelector('[data-compartir="copiar"]');
	const botonMenu = cajaCompartir.querySelector('[data-compartir="menu"]');
	const aviso = cajaCompartir.querySelector(".compartir-aviso");
	let temporizador;

	// Muestra un aviso pequeño ("Enlace copiado") y lo borra a los 3 segundos
	function avisar(texto) {
		aviso.textContent = texto;
		clearTimeout(temporizador);
		temporizador = setTimeout(function () {
			aviso.textContent = "";
		}, 3000);
	}

	// 1. COPIAR ENLACE
	botonCopiar.addEventListener("click", function () {
		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard.writeText(enlace).then(
				function () {
					avisar("Enlace copiado. Ya puedes pegarlo donde quieras.");
				},
				function () {
					copiarALaAntigua();
				}
			);
		} else {
			copiarALaAntigua();
		}
	});

	// Plan B para navegadores viejos: un cuadro de texto invisible que se copia y se borra
	function copiarALaAntigua() {
		const cuadro = document.createElement("textarea");
		cuadro.value = enlace;
		cuadro.setAttribute("readonly", "");
		cuadro.style.position = "fixed";
		cuadro.style.opacity = "0";
		document.body.appendChild(cuadro);
		cuadro.select();
		let copiado = false;
		try {
			copiado = document.execCommand("copy");
		} catch (error) {
			copiado = false;
		}
		document.body.removeChild(cuadro);
		avisar(copiado ? "Enlace copiado. Ya puedes pegarlo donde quieras." : "No se pudo copiar. Copia la dirección de la barra del navegador.");
	}

	// 2. EN EL CELULAR: un solo botón "Compartir"
	//    "pointer: coarse" = pantalla que se toca con el dedo (celular o tablet).
	//    navigator.share = el menú para compartir del teléfono (no existe en todos los navegadores).
	const esPantallaTactil = window.matchMedia("(pointer: coarse)").matches;

	if (esPantallaTactil && navigator.share) {
		cajaCompartir.classList.add("compartir-movil"); // style.css esconde los otros tres botones
		botonMenu.hidden = false;

		botonMenu.addEventListener("click", function () {
			navigator.share({ title: titulo, url: enlace }).catch(function () {
				// Si la persona cierra el menú sin elegir nada, no hacemos nada
			});
		});
	}
}
