// =====================================================================
// CARRITO DE ASESORÍAS
// Este archivo se carga en todas las páginas (Inicio, Blog, Asesorías y Contacto)
// para que el número del carrito en el menú siempre esté al día.
// La lista y los botones del carrito solo existen en asesorias.html.
// =====================================================================

// 1. AJUSTES QUE PUEDES CAMBIAR
// Tu número de WhatsApp: código de país (51 = Perú) + número, todo junto, sin "+" ni espacios.
const NUMERO_WHATSAPP = "51946147814";

// Nombre con el que se guarda el carrito en el navegador (localStorage)
const CLAVE_CARRITO = "carritoAsesorias";

// 2. LEER Y GUARDAR EL CARRITO
// localStorage solo guarda TEXTO. Por eso convertimos la lista a texto con JSON.stringify
// al guardar, y de texto a lista con JSON.parse al leer.
function leerCarrito() {
	try {
		return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
	} catch (e) {
		return []; // si el texto guardado está dañado, empezamos con el carrito vacío
	}
}

function guardarCarrito(carrito) {
	localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

// Convierte un número en precio: 50 -> "S/ 50.00"
function formatoSoles(numero) {
	return "S/ " + numero.toFixed(2);
}

// Suma los precios de todo el carrito
function calcularTotal(carrito) {
	let total = 0;
	carrito.forEach(function (item) {
		total = total + item.precio;
	});
	return total;
}

// 3. AGREGAR Y QUITAR
function agregarAlCarrito(id, nombre, precio) {
	const carrito = leerCarrito();

	// Cada asesoría va una sola vez: si ya está en el carrito, no la repetimos
	const yaEsta = carrito.some(function (item) {
		return item.id === id;
	});
	if (yaEsta) return;

	carrito.push({ id: id, nombre: nombre, precio: precio });
	guardarCarrito(carrito);
	actualizarTodo();
}

function quitarDelCarrito(id) {
	const carrito = leerCarrito().filter(function (item) {
		return item.id !== id; // nos quedamos con todas MENOS la que se quita
	});
	guardarCarrito(carrito);
	actualizarTodo();
}

// 4. DIBUJAR EN LA PÁGINA
// a) El número del menú (está en todas las páginas)
function actualizarContadorMenu() {
	const cantidad = leerCarrito().length;
	document.querySelectorAll(".contador-carrito").forEach(function (span) {
		span.textContent = cantidad;
	});
	document.querySelectorAll(".enlace-carrito").forEach(function (enlace) {
		enlace.setAttribute("aria-label", "Ver carrito: " + cantidad + " asesoría(s)");
	});
}

// b) Los botones "Agregar": si la asesoría ya está en el carrito, cambian a "Agregado ✓"
function actualizarBotonesAgregar() {
	const carrito = leerCarrito();
	document.querySelectorAll(".boton-agregar").forEach(function (boton) {
		const estaEnCarrito = carrito.some(function (item) {
			return item.id === boton.dataset.id;
		});
		boton.disabled = estaEnCarrito;
		boton.textContent = estaEnCarrito ? "Agregado ✓" : "Agregar";
	});
}

// c) La lista del carrito, el total y los botones de abajo
const listaCarrito = document.getElementById("carrito-lista");
const mensajeVacio = document.getElementById("carrito-vacio");
const textoTotal = document.getElementById("carrito-total");
const botonEnviar = document.getElementById("enviar-pedido");
const botonVaciar = document.getElementById("vaciar-carrito");

function dibujarCarrito() {
	if (!listaCarrito) return; // en Inicio, Blog y Contacto no hay carrito: no hacemos nada

	const carrito = leerCarrito();
	listaCarrito.innerHTML = "";

	carrito.forEach(function (item) {
		const li = document.createElement("li");

		const nombre = document.createElement("span");
		nombre.textContent = item.nombre;

		const precio = document.createElement("span");
		precio.className = "carrito-precio";
		precio.textContent = formatoSoles(item.precio);

		const botonQuitar = document.createElement("button");
		botonQuitar.type = "button";
		botonQuitar.className = "boton-quitar";
		botonQuitar.textContent = "Quitar";
		botonQuitar.setAttribute("aria-label", "Quitar " + item.nombre);
		botonQuitar.addEventListener("click", function () {
			quitarDelCarrito(item.id);
		});

		li.appendChild(nombre);
		li.appendChild(precio);
		li.appendChild(botonQuitar);
		listaCarrito.appendChild(li);
	});

	const vacio = carrito.length === 0;
	mensajeVacio.hidden = !vacio;
	textoTotal.textContent = formatoSoles(calcularTotal(carrito));
	botonEnviar.disabled = vacio; // no se puede enviar un pedido vacío
	botonVaciar.disabled = vacio;
}

function actualizarTodo() {
	actualizarContadorMenu();
	actualizarBotonesAgregar();
	dibujarCarrito();
}

// 5. ARMAR EL MENSAJE DE WHATSAPP
function armarMensaje() {
	const carrito = leerCarrito();
	const nombre = document.getElementById("carrito-nombre").value.trim();
	const pago = document.getElementById("carrito-pago").value;

	// Vamos juntando las líneas del mensaje en una lista; "\n" es un salto de línea
	const lineas = [];
	lineas.push("Hola, Enfócate. Quiero reservar estas asesorías:");
	carrito.forEach(function (item) {
		lineas.push("- " + item.nombre + ": " + formatoSoles(item.precio));
	});
	lineas.push("Total: " + formatoSoles(calcularTotal(carrito)));
	lineas.push("Pagaré por: " + pago);
	if (nombre !== "") {
		lineas.push("Mi nombre: " + nombre);
	}
	return lineas.join("\n");
}

// 6. CONECTAR LOS BOTONES
document.querySelectorAll(".boton-agregar").forEach(function (boton) {
	boton.addEventListener("click", function () {
		// dataset lee los atributos data-* del HTML (data-id, data-nombre, data-precio)
		agregarAlCarrito(boton.dataset.id, boton.dataset.nombre, Number(boton.dataset.precio));
	});
});

if (botonEnviar) {
	botonEnviar.addEventListener("click", function () {
		// encodeURIComponent convierte espacios, tildes y saltos de línea a un formato válido para un enlace
		const enlace = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(armarMensaje());
		window.open(enlace, "_blank"); // abre WhatsApp (app o web) en una pestaña nueva
	});
}

if (botonVaciar) {
	botonVaciar.addEventListener("click", function () {
		guardarCarrito([]);
		actualizarTodo();
	});
}

// Si el carrito cambia en OTRA pestaña del mismo sitio, actualizamos esta también
window.addEventListener("storage", actualizarTodo);

// Al cargar la página, mostramos el estado guardado
actualizarTodo();
