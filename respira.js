// RESPIRA Y DESCUBRE (solo en index.html)
// La persona mantiene presionado el círculo mientras respira una vez
// (inhala y exhala) y aparece su frase del día. Cada día toca otra frase.
// El "cómo se ve" está en style.css (busca "RESPIRA Y DESCUBRE").

// 1. LAS FRASES. Para cambiar una, edita su texto entre comillas.
//    Para agregar otra, escríbela en una línea nueva, con su coma al final.
const frasesDelDia = [
	// Para empezar
	"Empieza con cinco minutos. El resto llega solo.",
	"Hoy basta con dar el primer paso.",
	"Abre el libro antes que el celular.",
	"Elige una sola cosa y termínala.",
	"Empezar con dudas también es empezar.",
	"Lo que hoy te cuesta, mañana te costará menos.",
	// Para concentrarte
	"Deja el celular en otra habitación y mira qué pasa.",
	"Ese mensaje puede esperar. Tu meta lleva tiempo esperando.",
	"Tu atención es tuya. Decide a qué se la das.",
	"Una hora de verdad vale más que una tarde a medias.",
	"Haz silencio afuera y escucharás lo que piensas.",
	"Una página leída con calma vale más que diez a la carrera.",
	// Para cuando fallas
	"Te distrajiste. Te diste cuenta. Ya puedes volver.",
	"Un mal día no borra todo lo que avanzaste.",
	"Volver a empezar también es avanzar.",
	"Trátate como tratarías a un buen amigo.",
	"Una recaída es un momento, no tu historia completa.",
	"Pedir ayuda también es ser fuerte.",
	// Para ser constante
	"Un poco cada día llega muy lejos.",
	"Cada vez que vuelves, el hábito se hace más fuerte.",
	"Nadie ve tu esfuerzo de hoy, pero tú lo vas a notar.",
	"Cuida tus mañanas y ellas cuidarán tu día.",
	"Descansar bien también es estudiar.",
	"Avanza a tu ritmo. Esto no es una carrera.",
	// Para recordar por qué
	"Piensa en quién quieres ser al terminar este año.",
	"La vida que quieres pasa fuera de la pantalla.",
	"Hay alguien a tu lado que merece tu atención completa.",
	"Tu futuro se construye en tardes como esta.",
	"Aburrirte un rato también le hace bien a tu mente.",
	"Respira. Tienes tiempo para lo que de verdad importa.",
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
	const otraVez = respira.querySelector(".respira-otra-vez");
	const textoInicial = guia.textContent;
	const CLAVE = "enfocate-respira"; // aquí el navegador recuerda el último día que respiró

	let reloj = null; // el temporizador de la parte actual (null = no está respirando)
	let diaMostrado = null; // de qué día es la frase que se está viendo

	// Número del día de hoy según el reloj de la persona: sube de 1 en 1 a medianoche
	const numeroDeHoy = function () {
		const hoy = new Date();
		return Math.round(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) / 86400000);
	};

	// Si el navegador no deja guardar (modo privado), el juego funciona igual, solo que no recuerda
	const leerDia = function () {
		try {
			return Number(localStorage.getItem(CLAVE));
		} catch (error) {
			return 0;
		}
	};
	const guardarDia = function (dia) {
		try {
			localStorage.setItem(CLAVE, dia);
		} catch (error) {
			// no pasa nada
		}
	};

	const mostrarFrase = function () {
		diaMostrado = numeroDeHoy();
		// Cada día avanza una frase de la lista; al llegar a la última, vuelve a la primera.
		frase.textContent = frasesDelDia[diaMostrado % frasesDelDia.length];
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

	// 6. Si hoy ya respiró, al volver encuentra su frase directamente
	if (leerDia() === numeroDeHoy()) mostrarFrase();
}
