import { Router } from "express";
import { obtenerDB } from "../config/database.js";
import { validarToken } from "../middlewares/validarTokenMiddleware.js";
import { validarAdmin } from "../middlewares/validarAdminMiddleware.js";

const router = Router();

// GET - Obtener todos los productos
router.get("/", async (req, res) => {
  try {
    const db = obtenerDB();
    const productos = await db
      .collection("productos")
      .find({})
      .toArray();

    res.status(200).json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al consultar productos"
    });
  }
});

// POST - Crear un producto nuevo
router.post("/", validarToken, validarAdmin, async (req, res) => {
  /* #swagger.tags = ['Productos']
     #swagger.summary = 'Crear un producto'
     #swagger.security = [{ "Bearer": [] }]
     #swagger.parameters['producto'] = {
       in: 'body',
       required: true,
       schema: {
         nombre: 'Spider-Man 2',
         descripcion: 'Videojuego para PlayStation 5',
         categoria: 'Videojuegos',
         plataforma: 'PS5',
         precio: 59990,
         stock: 5,
         imagen: '',
         activo: true
       }
     }
  */

  try {
    const {
      nombre,
      descripcion,
      categoria,
      plataforma,
      precio,
      stock,
      imagen,
      activo
    } = req.body;

    if (
      !nombre ||
      typeof precio !== "number" ||
      precio < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        mensaje: "Nombre, precio y stock válidos son obligatorios"
      });
    }

    const db = obtenerDB();

    const nuevoProducto = {
      nombre,
      descripcion: descripcion ?? "",
      categoria: categoria ?? "",
      plataforma: plataforma ?? "",
      precio,
      stock,
      imagen: imagen ?? "",
      activo: activo ?? true
    };

    const resultado = await db
      .collection("productos")
      .insertOne(nuevoProducto);

    res.status(201).json({
      mensaje: "Producto creado correctamente",
      producto: {
        _id: resultado.insertedId,
        ...nuevoProducto
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al crear el producto"
    });
  }
});

export default router;
