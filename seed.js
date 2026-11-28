const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./miga.db');

const productos = [
  // POSTRES
  { nombre: "Beso de Angel", precio: 50, stock: 12, imagen: "img/angel.jpg" },
  { nombre: "Chocoflan", precio: 50, stock: 10, imagen: "img/chocoflan.jpg" },
  { nombre: "Cheesecake de Zarzamora", precio: 50, stock: 8, imagen: "img/CHEESCAKE_ZARZAMORA.jpg" },
  { nombre: "Cheesecake Tortuga", precio: 50, stock: 5, imagen: "img/cheescake_tortuga.jpg" },
  { nombre: "Cheescake de Oreo", precio: 50, stock: 15, imagen: "img/cheescake_oreo.jpg" },
  { nombre: "Empanada Rellena", precio: 12, stock: 20, imagen: "img/empanadas.jpg" },
  { nombre: "Galleta Clasica", precio: 12, stock: 25, imagen: "img/galleta_clasica.png" },
  { nombre: "Mini Hotcakes", precio: 35, stock: 15, imagen: "img/HOTCAKES.jpg" },
  { nombre: "Mini Donitas", precio: 35, stock: 15, imagen: "img/DONITAS.jpg" },
  { nombre: "Mini Waffles", precio: 35, stock: 15, imagen: "img/waffles.png" },
  { nombre: "Mojadito con Nuez", precio: 35, stock: 10, imagen: "img/mojadito_1.jpg" },
  { nombre: "Mojadito con Chispas de Chocolate", precio: 35, stock: 10, imagen: "img/mojadito_2.jpg" },
  { nombre: "Mojadito de Galleta Oreo", precio: 35, stock: 10, imagen: "img/mojadito_3.jpg" },
  { nombre: "Panque de Elote", precio: 35, stock: 12, imagen: "img/panque_elote.jpg" },
  { nombre: "Panque de Platano", precio: 35, stock: 12, imagen: "img/panque_platano.jpg" },
  { nombre: "Pay de Queso", precio: 50, stock: 10, imagen: "img/cheescake.jpg" },
  { nombre: "Pastel Matilda", precio: 300, stock: 5, imagen: "img/pastel_matilda.jpg" },
  { nombre: "Trenza de Nutella y Philadelfia", precio: 35, stock: 15, imagen: "img/trenza.jpg" },
  { nombre: "Trenza de Zarzamora", precio: 35, stock: 15, imagen: "img/trenza.jpg" },

  // DESAYUNOS Y EVENTOS
  { nombre: "Desayuno Dulce", precio: 240, stock: 8, imagen: "img/desayuno_5.jpg" },
  { nombre: "Desayuno de Cumpleaños", precio: 240, stock: 8, imagen: "img/cumpleaños 1.jpg" },
  { nombre: "Desayuno para Cumpleaños", precio: 320, stock: 8, imagen: "img/cumpleaños 3.jpg" },
  { nombre: "Desayuno Fresco", precio: 240, stock: 8, imagen: "img/desayuno_2.jpg" },
  { nombre: "Desayuno Amigable", precio: 240, stock: 8, imagen: "img/desayuno_3.jpg" },
  { nombre: "Desayuno para Mamá", precio: 320, stock: 8, imagen: "img/desayuno1.jpg" },
  { nombre: "Desayuno para Pareja", precio: 320, stock: 8, imagen: "img/desayuno_6.jpg" },
  { nombre: "Desayuno para el Dia del Maestro", precio: 350, stock: 8, imagen: "img/maestro.jpg" },
  { nombre: "Eventos", precio: 240, stock: 10, imagen: "img/eventos.jpg" },

  // BEBIDAS
  { nombre: "Soda Italiana", precio: 50, stock: 30, imagen: "img/bebida 1.jpg" },
  { nombre: "Capuchino", precio: 70, stock: 20, imagen: "img/bebida 3.jpg" },
  { nombre: "Cafe", precio: 70, stock: 25, imagen: "img/bebida cafe.jpg" },
  { nombre: "Frappe de Moka", precio: 70, stock: 20, imagen: "img/bebida moka.jpg" },
  { nombre: "Frappe de Carlos V", precio: 70, stock: 20, imagen: "img/bebida carlos.jpg" },
  { nombre: "Frappe de Ferrero Rocher", precio: 60, stock: 20, imagen: "img/bebida 9.jpg" },
  { nombre: "Frappe de Crema Irlandesa", precio: 70, stock: 20, imagen: "img/bebida mazapan.jpg" },
  { nombre: "Frappe de Gansito", precio: 60, stock: 20, imagen: "img/bebida 6.jpg" },
  { nombre: "Frappe de Oreo", precio: 60, stock: 20, imagen: "img/bebida 7.jpg" },
  { nombre: "Frappe de Taroo", precio: 60, stock: 20, imagen: "img/bebida 8.jpg" },
  { nombre: "Frappe de Mazapan", precio: 60, stock: 20, imagen: "img/mazapan.jpg" }
];

db.serialize(() => {
  const stmt = db.prepare("INSERT OR IGNORE INTO inventario (nombre, precio, stock, imagen) VALUES (?, ?, ?, ?)");
  productos.forEach(p => stmt.run(p.nombre, p.precio, p.stock, p.imagen));
  stmt.finalize();
  console.log("✅ Todos los postres y productos se han guardado en la base de datos miga.db.");
});
