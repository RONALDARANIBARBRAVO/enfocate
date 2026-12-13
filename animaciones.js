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
