// RESPIRA Y DESCUBRE (solo en index.html)
// La persona mantiene presionado el círculo mientras respira una vez
// (inhala y exhala) y aparece su frase del día. Cada día toca otra frase.
// El "cómo se ve" está en style.css (busca "RESPIRA Y DESCUBRE").

// 1. LAS FRASES. Para cambiar una, edita su texto entre comillas.
//    Para agregar otra, copia una línea completa y cambia el texto y el autor.
//    "El éxito no es el final…" suele atribuirse a Churchill, pero no hay pruebas de que la dijera:
//    https://quoteinvestigator.com/2013/09/03/success-final/
const frasesDelDia = [
	{ texto: "La vida que quieres pasa fuera de la pantalla.", autor: "Enfócate" },
	{ texto: "Un mal día no borra todo lo que avanzaste.", autor: "Enfócate" },
	{ texto: "Respira, y haz las cosas que de verdad importan.", autor: "Enfócate" },
	{ texto: "Aburrirte un rato también le hace bien a tu mente.", autor: "Enfócate" },
	{ texto: "Volver a empezar también es avanzar.", autor: "Enfócate" },
	{ texto: "Hay alguien a tu lado que merece tu atención completa.", autor: "Enfócate" },
	{
		texto: "El éxito no es el final, y el fracaso no es fatal: lo que cuenta es el coraje para seguir adelante.",
		autor: "Autor desconocido",
	},
	{ texto: "Una recaída es un momento, no tu historia completa.", autor: "Enfócate" },
	{
		texto: "Aprende a tener éxito desde el fracaso. Los tropiezos y los fracasos son peldaños hacia el éxito.",
		autor: "Atribuida a Dale Carnegie",
	},
	{ texto: "Tu futuro se construye en tardes como esta.", autor: "Enfócate" },
	{ texto: "Pedir ayuda también es ser fuerte.", autor: "Enfócate" },
];

// 2. CUÁNTO DURA cada parte, en milisegundos (4000 = 4 segundos).
//    Si cambias estos números, cambia también los de style.css.
const TIEMPO_INHALAR = 4000;
const TIEMPO_EXHALAR = 4000;

const respira = document.querySelector(".respira");

if (respira) {
	const circulo = respira.querySelector(".respira-circulo");
	const guia = respira.querySelector(".respira-guia");
	const sinPresionar = respira.querySelector(".respira-sin-presionar");
	const resultado = respira.querySelector(".respira-resultado");
	const frase = respira.querySelector(".respira-frase");
	const autor = respira.querySelector(".respira-autor");
	const otraVez = respira.querySelector(".respira-otra-vez");
	const textoInicial = guia.textContent;
	const CLAVE = "enfocate-respira"; // nombre con el que el navegador recuerda que ya respiró

	let reloj = null; // el temporizador de la parte actual (null = no está respirando)
	let diaMostrado = null; // de qué día es la frase que se está viendo

	// Número del día de hoy según el reloj de la persona: sube de 1 en 1 a medianoche
	const numeroDeHoy = function () {
		const hoy = new Date();
		return Math.round(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) / 86400000);
	};

	// sessionStorage recuerda cosas solo mientras la pestaña está abierta: se conserva al pasar
	// del Inicio al Blog y volver, y se borra solo al cerrar. Guardamos el día en que respiró.
	// Si el navegador no deja guardar, el juego funciona igual, solo que no recuerda.
	const leerDia = function () {
		try {
			return Number(sessionStorage.getItem(CLAVE));
		} catch (error) {
			return 0;
		}
	};
	const guardarDia = function (dia) {
		try {
			sessionStorage.setItem(CLAVE, dia);
		} catch (error) {
			// no pasa nada
		}
	};

	const mostrarFrase = function () {
		diaMostrado = numeroDeHoy();
		// Cada día avanza una frase de la lista; al llegar a la última, vuelve a la primera.
		const fraseDeHoy = frasesDelDia[diaMostrado % frasesDelDia.length];
		frase.textContent = fraseDeHoy.texto;
		autor.textContent = fraseDeHoy.autor;
		// Las frases largas van con letra un poco más chica (ver style.css)
		frase.classList.toggle("frase-larga", frase.textContent.length > 80);
		respira.classList.add("con-frase");
	};

	const mostrarCirculo = function () {
		respira.classList.remove("con-frase");
		guia.textContent = textoInicial;
		sinPresionar.hidden = true;
		diaMostrado = null;
	};

	const terminar = function () {
		reloj = null;
		respira.classList.remove("respirando", "exhalando");
		mostrarFrase();
		guardarDia(diaMostrado);
		resultado.focus({ preventScroll: true }); // el lector de pantalla lee la frase
	};

	const empezar = function () {
		if (reloj !== null) return;
		sinPresionar.hidden = true;
		guia.textContent = "Inhala…";
		respira.classList.add("respirando");
		reloj = setTimeout(function () {
			guia.textContent = "Exhala…";
			respira.classList.add("exhalando");
			reloj = setTimeout(terminar, TIEMPO_EXHALAR);
		}, TIEMPO_INHALAR);
	};

	// Soltó antes de tiempo: el círculo vuelve a su tamaño, sin regaños
	const soltar = function () {
		if (reloj === null) return;
		clearTimeout(reloj);
		reloj = null;
		respira.classList.remove("respirando", "exhalando");
		guia.textContent = "Sin apuro. Mantén presionado hasta terminar de exhalar.";
		sinPresionar.hidden = false;
	};

	// 3. CON EL MOUSE O EL DEDO: empieza al presionar y se detiene al soltar
	circulo.addEventListener("pointerdown", function (evento) {
		if (evento.button !== 0) return; // solo el botón principal del mouse
		// Así sigue contando aunque el dedo se mueva un poco fuera del círculo
		circulo.setPointerCapture(evento.pointerId);
		empezar();
	});
	circulo.addEventListener("pointerup", soltar);
	// El teléfono cancela el toque cuando la persona solo quería bajar la página: queda como al inicio
	circulo.addEventListener("pointercancel", function () {
		if (reloj === null) return;
		soltar();
		mostrarCirculo();
	});
	// Mientras respira, mover un poco el dedo no debe bajar la página...
	circulo.addEventListener(
		"touchmove",
		function (evento) {
			if (reloj !== null && evento.cancelable) evento.preventDefault();
		},
		{ passive: false },
	);
	// ...ni dejar el dedo quieto debe abrir el menú del teléfono
	circulo.addEventListener("contextmenu", function (evento) {
		evento.preventDefault();
	});

	// 4. CON EL TECLADO O UN LECTOR DE PANTALLA: basta presionar una vez.
	//    (detail === 0 significa que el clic no vino del mouse ni del dedo)
	circulo.addEventListener("click", function (evento) {
		if (evento.detail === 0) empezar();
	});
	sinPresionar.addEventListener("click", function () {
		circulo.focus({ preventScroll: true });
		empezar();
	});

	otraVez.addEventListener("click", function () {
		mostrarCirculo();
		circulo.focus({ preventScroll: true });
	});

	// 5. Si cambia de pestaña a medias, se detiene. Si vuelve otro día, le toca una frase nueva.
	document.addEventListener("visibilitychange", function () {
		if (document.hidden) {
			soltar();
		} else if (diaMostrado !== null && diaMostrado !== numeroDeHoy()) {
			mostrarCirculo();
		}
	});

	// 6. Si ya respiró hoy en esta visita, al volver al Inicio encuentra su frase.
	//    Cuando cierra el sitio y entra de nuevo, empieza otra vez con el círculo.
	if (leerDia() === numeroDeHoy()) mostrarFrase();
}
