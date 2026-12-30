// ANIMACIÓN "APARECER AL BAJAR" (se usa en las 5 páginas)
// Las tarjetas del blog, las imágenes y las noticias aparecen de a poco
// cuando el lector baja y llegan a la pantalla. El "cómo se ve" está en
// style.css (busca "APARECER AL BAJAR"); este archivo solo decide CUÁNDO.

// 1. ¿La persona pidió "reducir el movimiento" en su dispositivo?
//    matchMedia pregunta al navegador lo mismo que el @media del CSS.
//    Si dice que sí, no hacemos nada: todo se ve normal, sin animación.
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 2. ¿El navegador conoce IntersectionObserver? (todos los actuales sí).
//    Si es uno muy antiguo, tampoco animamos, para no esconder nada.
if (!reducirMovimiento && "IntersectionObserver" in window) {
	// 3. Elegimos QUÉ se anima, con selectores de CSS separados por comas:
	//    - .tarjeta               → las tarjetas de "Últimos artículos" del inicio
	//    - .entrada               → cada artículo de la lista del blog
	//    - main article img       → las fotos dentro de los artículos
	//    - .proposito img         → la foto y la mascota del inicio
	//    - aside li               → cada noticia destacada (panel de los posts)
	//    - .respaldo-logos        → el logo de la UCH
	const elementos = document.querySelectorAll(
		".tarjeta, .entrada, main article:not(.entrada) img, .proposito img, aside li, .respaldo-logos"
	);

	// 4. Creamos un "observador": una función que el navegador llama sola
	//    cada vez que uno de los elementos entra o sale de la pantalla.
	const observador = new IntersectionObserver(
		function (entradas) {
			entradas.forEach(function (entrada) {
				// isIntersecting = true cuando el elemento ya se ve en pantalla
				if (entrada.isIntersecting) {
					entrada.target.classList.add("visible"); // el CSS lo hace aparecer
					observador.unobserve(entrada.target); // ya apareció: dejamos de vigilarlo (solo anima una vez)
				}
			});
		},
		{
			threshold: 0.15, // avisa cuando se ve al menos el 15% del elemento
		}
	);

	// 5. A cada elemento: le ponemos "aparecer" (lo deja transparente y
	//    un poco más abajo) y le pedimos al observador que lo vigile.
	elementos.forEach(function (elemento) {
		elemento.classList.add("aparecer");
		observador.observe(elemento);
	});
}

// =====================================================================
// FRASES DEL INICIO: LAS PALABRAS SE ENCIENDEN AL BAJAR
// Busca las frases que tengan data-encender (solo están en index.html).
// Van en orden: una frase no empieza hasta que termina la anterior.
// Si subes, las palabras se apagan otra vez. El "cómo se ve" está en
// style.css (busca "PALABRAS QUE SE ENCIENDEN").
// Si la persona pidió reducir el movimiento, no se tocan: se ven completas.
// =====================================================================
const frasesEncender = document.querySelectorAll("[data-encender]");

if (frasesEncender.length > 0 && !reducirMovimiento) {
	// 1. Separamos cada frase en palabras y metemos cada una en su <span>
	//    (respetando lo que ya tenga adentro, como el <span class="frase-clave">)
	const frases = Array.from(frasesEncender).map(function (frase) {
		const palabras = [];
		const separar = function (nodo) {
			if (nodo.nodeType !== Node.TEXT_NODE) {
				Array.from(nodo.childNodes).forEach(separar);
				return;
			}
			const trozos = document.createDocumentFragment();
			nodo.textContent.split(/(\s+)/).forEach(function (texto) {
				if (texto.trim() === "") {
					trozos.append(texto); // los espacios quedan igual
					return;
				}
				const palabra = document.createElement("span");
				palabra.className = "palabra";
				palabra.textContent = texto;
				palabras.push(palabra);
				trozos.append(palabra);
			});
			nodo.replaceWith(trozos);
		};
		separar(frase);
		return { elemento: frase, palabras: palabras };
	});

	// 2. Según cuánto se ha bajado, decidimos cuántas palabras van encendidas
	const encenderPalabras = function () {
		const alto = window.innerHeight;
		const bajado = window.scrollY;
		let finAnterior = 0; // dónde terminó de encenderse la frase de arriba

		frases.forEach(function (frase) {
			const caja = frase.elemento.getBoundingClientRect();
			const centro = caja.top + caja.height / 2 + bajado; // lugar de la frase en la página

			// Empieza cuando la frase asoma (90 % de la pantalla) y termina cuando
			// llega un poco más arriba de la mitad (45 %): ahí ya se lee completa.
			const inicio = Math.max(finAnterior, centro - alto * 0.9);
			const fin = Math.max(inicio + 150, centro - alto * 0.45);
			const avance = (bajado - inicio) / (fin - inicio); // 0 = nada, 1 = todo
			finAnterior = fin;

			frase.palabras.forEach(function (palabra, i) {
				palabra.classList.toggle("encendida", avance >= (i + 1) / frase.palabras.length);
			});
		});
	};

	// 3. Lo revisamos al bajar o cambiar el tamaño, una sola vez por cuadro
	let pendiente = false;
	const pedirRevision = function () {
		if (pendiente) return;
		pendiente = true;
		requestAnimationFrame(function () {
			pendiente = false;
			encenderPalabras();
		});
	};
	window.addEventListener("scroll", pedirRevision, { passive: true });
	window.addEventListener("resize", pedirRevision);
	window.addEventListener("load", pedirRevision);
	encenderPalabras();
}
