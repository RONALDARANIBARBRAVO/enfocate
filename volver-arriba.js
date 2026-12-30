// BOTÓN "VOLVER ARRIBA" (se usa en los posts, el Inicio y el Blog)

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

// 4. En el Inicio, el logo grande del final llega hasta el borde de abajo.
//    Si el botón va a quedar encima del logo, lo subimos para que descanse justo arriba de él.
const logoFinal = document.querySelector(".logo-final img");

function cuidarLogoFinal() {
	botonArriba.style.bottom = ""; // volvemos a su sitio normal (el de style.css) antes de medir
	const logo = logoFinal.getBoundingClientRect();
	const chocaDeLado = logo.right > botonArriba.offsetLeft; // en pantallas anchas pasa por el costado, sin tocarlo
	const sitioNormal = parseFloat(getComputedStyle(botonArriba).bottom);
	const sobreElLogo = document.documentElement.clientHeight - logo.top + 4; // 4px de separación
	if (chocaDeLado && sobreElLogo > sitioNormal) {
		botonArriba.style.bottom = sobreElLogo + "px";
	}
}

if (logoFinal) {
	window.addEventListener("scroll", cuidarLogoFinal);
	window.addEventListener("resize", cuidarLogoFinal);
}
