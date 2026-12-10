// BOTÓN "VOLVER ARRIBA" (se usa en los posts)

// 1. Buscamos el botón en la página por su id
const botonArriba = document.getElementById("volver-arriba");

// 2. Cada vez que el lector baja o sube (evento "scroll"), revisamos cuánto bajó.
//    window.scrollY = cuántos píxeles se ha bajado desde arriba de la página.
//    Si bajó más de 400px, mostramos el botón; si no, lo escondemos.
window.addEventListener("scroll", function () {
	if (window.scrollY > 400) {
		botonArriba.classList.add("visible");
	} else {
		botonArriba.classList.remove("visible");
	}
});

// 3. Al hacer clic, subimos hasta arriba (top: 0) de forma suave ("smooth")
botonArriba.addEventListener("click", function () {
	window.scrollTo({ top: 0, behavior: "smooth" });
});
