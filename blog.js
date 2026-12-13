// BLOG: 6 ARTÍCULOS POR SECCIÓN Y UN BOTÓN "VER MÁS"
// Para no invitar a bajar sin fin (como en las redes), cada sección del blog
// muestra solo 6 artículos. Si hay más, aparece el botón "Ver más" y cada clic
// enseña 6 más. Si este archivo no carga, simplemente se ven todas.

const TARJETAS_POR_VEZ = 6;

document.querySelectorAll(".seccion-blog").forEach(function (seccion) {
	const tarjetas = Array.from(seccion.querySelectorAll(".entrada"));
	const boton = seccion.querySelector(".ver-mas");
	if (!boton) return;

	let visibles = TARJETAS_POR_VEZ;

	function actualizar() {
		tarjetas.forEach(function (tarjeta, i) {
			tarjeta.hidden = i >= visibles; // las que pasan del límite se esconden
		});
		boton.hidden = visibles >= tarjetas.length; // sin tarjetas escondidas, no hace falta el botón
	}

	boton.addEventListener("click", function () {
		const primeraNueva = visibles;
		visibles += TARJETAS_POR_VEZ;
		actualizar();
		// Llevamos el foco a la primera tarjeta nueva (ayuda a quien usa teclado o lector de pantalla)
		const enlace = tarjetas[primeraNueva] && tarjetas[primeraNueva].querySelector(".entrada-titulo a");
		if (enlace) enlace.focus();
	});

	actualizar();
});
