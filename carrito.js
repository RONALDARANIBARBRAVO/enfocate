// =====================================================================
// CARRITO DE ASESORÍAS
// Este archivo se carga en TODAS las páginas (inicio, blog, contacto y asesorías):
//   - En todas: actualiza el numerito del carrito que está en el menú.
//   - Solo en asesorias.html: los botones "Agregar", la lista del carrito
//     y el botón que envía el pedido por WhatsApp.
// El carrito se guarda en localStorage (la "memoria" del navegador),
// igual que tu contador de días: si el visitante cierra la página, no se pierde.
// =====================================================================

// 1. DATOS QUE PUEDES CAMBIAR -----------------------------------------

// Tu número de WhatsApp: código de país (51 = Perú) + número, SIN espacios ni "+".
// Es el mismo que aparece en el pie de página.
const NUMERO_WHATSAPP = "51946147814";

// La lista de asesorías que vendes. Para agregar una nueva:
//   1) copia una línea y cambia el id, el nombre y el precio;
//   2) en asesorias.html copia una tarjeta y pon el mismo id en data-id="...".
// El precio está en soles (S/). Los precios de abajo son de EJEMPLO: cámbialos por los tuyos.
const ASESORIAS = [
	{ id: "inicial", nombre: "Asesoría inicial (1 sesión de 45 min)", precio: 30 },
	{ id: "plan-4-semanas", nombre: "Plan de 4 semanas (4 sesiones + seguimiento)", precio: 100 },
	{ id: "productividad", nombre: "Asesoría de productividad y hábitos digitales", precio: 40 },
];

// Nombre con el que se guarda el carrito en localStorage
const CLAVE_CARRITO = "carritoAsesorias";

// 2. LEER Y GUARDAR EL CARRITO ----------------------------------------
// El carrito es una lista de objetos así: [{ id: "inicial", cantidad: 1 }, ...]
// localStorage solo guarda TEXTO, por eso usamos JSON.stringify (lista -> texto)
// y JSON.parse (texto -> lista).

function leerCarrito() {
	try {
		return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
	} catch (e) {
		return []; // si el texto guardado está dañado, empezamos con un carrito vacío
	}
}

function guardarCarrito(carrito) {
	localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
	actualizarContadorCarrito(); // cada vez que guardamos, el numerito del menú se actualiza
}

// Busca una asesoría de la lista por su id (por ejemplo "inicial")
function buscarAsesoria(id) {
	return ASESORIAS.find(function (asesoria) {
		return asesoria.id === id;
	});
}

// Convierte 30 en "S/ 30.00"
function soles(monto) {
	return "S/ " + monto.toFixed(2);
}

// 3. NUMERITO DEL MENÚ (en todas las páginas) -------------------------

function actualizarContadorCarrito() {
	const contador = document.getElementById("contador-carrito");
	if (!contador) return; // si la página no tiene el numerito, no hacemos nada

	// Sumamos las cantidades: 2 iniciales + 1 plan = 3
	let total = 0;
	leerCarrito().forEach(function (item) {
		total += item.cantidad;
	});

	contador.textContent = total;
	contador.hidden = total === 0; // si está vacío, el numerito se esconde
}

actualizarContadorCarrito();

// 4. AGREGAR, QUITAR Y CAMBIAR CANTIDAD -------------------------------

function agregarAlCarrito(id) {
	const carrito = leerCarrito();
	const existente = carrito.find(function (item) {
		return item.id === id;
	});

	if (existente) {
		existente.cantidad += 1; // ya estaba: solo sube la cantidad
	} else {
		carrito.push({ id: id, cantidad: 1 }); // es nueva: la agregamos
	}

	guardarCarrito(carrito);
	dibujarCarrito();
}

function cambiarCantidad(id, cambio) {
	let carrito = leerCarrito();
	carrito.forEach(function (item) {
		if (item.id === id) item.cantidad += cambio;
	});
	// Si alguna cantidad llega a 0, la sacamos del carrito
	carrito = carrito.filter(function (item) {
		return item.cantidad > 0;
	});
	guardarCarrito(carrito);
	dibujarCarrito();
}

// 5. DIBUJAR EL CARRITO (solo en asesorias.html) ----------------------

const listaCarrito = document.getElementById("carrito-lista");
const totalCarrito = document.getElementById("carrito-total");
const carritoVacio = document.getElementById("carrito-vacio");
const botonVaciar = document.getElementById("vaciar-carrito");
const formularioPedido = document.getElementById("form-pedido");

function calcularTotal() {
	let total = 0;
	leerCarrito().forEach(function (item) {
		const asesoria = buscarAsesoria(item.id);
		if (asesoria) total += asesoria.precio * item.cantidad;
	});
	return total;
}

function dibujarCarrito() {
	if (!listaCarrito) return; // no estamos en asesorias.html

	const carrito = leerCarrito();
	listaCarrito.innerHTML = ""; // borramos lo anterior y lo volvemos a dibujar

	carrito.forEach(function (item) {
		const asesoria = buscarAsesoria(item.id);
		if (!asesoria) return; // por si borraste una asesoría de la lista

		// Creamos: <li> nombre  [-] 1 [+]  S/ 30.00 </li>
		const li = document.createElement("li");
		li.className = "carrito-item";

		const nombre = document.createElement("span");
		nombre.className = "carrito-nombre";
		nombre.textContent = asesoria.nombre;

		const controles = document.createElement("span");
		controles.className = "carrito-cantidad";

		const menos = document.createElement("button");
		menos.type = "button";
		menos.textContent = "−";
		menos.setAttribute("aria-label", "Quitar una: " + asesoria.nombre);
		menos.addEventListener("click", function () {
			cambiarCantidad(item.id, -1);
		});

		const cantidad = document.createElement("span");
		cantidad.textContent = item.cantidad;

		const mas = document.createElement("button");
		mas.type = "button";
		mas.textContent = "+";
		mas.setAttribute("aria-label", "Agregar otra: " + asesoria.nombre);
		mas.addEventListener("click", function () {
			cambiarCantidad(item.id, 1);
		});

		controles.append(menos, cantidad, mas);

		const subtotal = document.createElement("span");
		subtotal.className = "carrito-subtotal";
		subtotal.textContent = soles(asesoria.precio * item.cantidad);

		li.append(nombre, controles, subtotal);
		listaCarrito.appendChild(li);
	});

	const vacio = carrito.length === 0;
	carritoVacio.hidden = !vacio; // el mensaje "Tu carrito está vacío" solo se ve si no hay nada
	formularioPedido.hidden = vacio; // el formulario de pedido solo se ve si hay algo
	botonVaciar.hidden = vacio;
	totalCarrito.textContent = soles(calcularTotal());
}

// 6. BOTONES "AGREGAR" DE CADA TARJETA --------------------------------
// Cada botón tiene data-id="..." para saber qué asesoría agregar.

document.querySelectorAll(".boton-agregar").forEach(function (boton) {
	boton.addEventListener("click", function () {
		agregarAlCarrito(boton.dataset.id);

		// Pequeño aviso en el mismo botón durante 1 segundo
		boton.textContent = "¡Agregado! ✓";
		setTimeout(function () {
			boton.textContent = "Agregar al carrito";
		}, 1000);
	});
});

if (botonVaciar) {
	botonVaciar.addEventListener("click", function () {
		if (confirm("¿Seguro que quieres vaciar el carrito?")) {
			guardarCarrito([]);
			dibujarCarrito();
		}
	});
}

// 7. ENVIAR EL PEDIDO POR WHATSAPP ------------------------------------
// Armamos un texto con el resumen y abrimos https://wa.me/NUMERO?text=MENSAJE
// encodeURIComponent convierte espacios, tildes y saltos de línea en un formato
// que se puede poner dentro de un enlace.

if (formularioPedido) {
	formularioPedido.addEventListener("submit", function (evento) {
		evento.preventDefault(); // evita que la página se recargue al enviar

		const carrito = leerCarrito();
		if (carrito.length === 0) return;

		const nombreCliente = document.getElementById("pedido-nombre").value.trim();
		const metodo = document.getElementById("pedido-pago").value;

		let mensaje = "¡Hola! Quiero contratar estas asesorías de Enfócate:\n\n";
		carrito.forEach(function (item) {
			const asesoria = buscarAsesoria(item.id);
			if (!asesoria) return;
			mensaje += "• " + item.cantidad + " x " + asesoria.nombre + " = " + soles(asesoria.precio * item.cantidad) + "\n";
		});
		mensaje += "\nTotal: " + soles(calcularTotal());
		mensaje += "\nNombre: " + nombreCliente;
		mensaje += "\nPagaré por: " + metodo;
		mensaje += "\n\nTe enviaré la captura del pago por aquí.";

		const enlace = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(mensaje);
		window.open(enlace, "_blank"); // abre WhatsApp en una pestaña nueva
	});
}

dibujarCarrito();
