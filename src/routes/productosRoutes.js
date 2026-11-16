import { Router } from "express";
import { obtenerDB } from "../config/database.js";
import { validarToken } from "../middlewares/validarTokenMiddleware.js";
import { validarAdmin } from "../middlewares/validarAdminMiddleware.js";
import { ObjectId } from "mongodb";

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

 // PUT - Actualizar un producto existente
router.put("/:id", validarToken, validarAdmin, async (req, res) => {
  /* #swagger.tags = ['Productos']
     #swagger.summary = 'Actualizar un producto'
     #swagger.security = [{ "Bearer": [] }]
     #swagger.parameters['id'] = {
       in: 'path',
       required: true,
       type: 'string'
     }
     #swagger.parameters['producto'] = {
       in: 'body',
       required: true,
       schema: {
         nombre: 'God of War Ragnarök',
         descripcion: 'Videojuego para PlayStation 5',
         categoria: 'Videojuegos',
         plataforma: 'PS5',
         precio: 45990,
         stock: 15,
         imagen: '',
         activo: true
       }
     }
  */

  try {
    const { id } = req.params;

    // Validar el identificador de MongoDB
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: "ID de producto inválido"
      });
    }

    const camposPermitidos = [
      "nombre",
      "descripcion",
      "categoria",
      "plataforma",
      "precio",
      "stock",
      "imagen",
      "activo"
    ];

    const datos = Object.fromEntries(
      Object.entries(req.body ?? {}).filter(
        ([campo]) => camposPermitidos.includes(campo)
      )
    );

    if (Object.keys(datos).length === 0) {
      return res.status(400).json({
        mensaje: "No se enviaron campos válidos"
      });
    }

    // Validar los datos recibidos
    if (
      (datos.nombre !== undefined &&
        (typeof datos.nombre !== "string" ||
          !datos.nombre.trim())) ||
      (datos.precio !== undefined &&
        (typeof datos.precio !== "number" ||
          !Number.isFinite(datos.precio) ||
          datos.precio < 0)) ||
      (datos.stock !== undefined &&
        (!Number.isInteger(datos.stock) ||
          datos.stock < 0)) ||
      (datos.activo !== undefined &&
        typeof datos.activo !== "boolean")
    ) {
      return res.status(400).json({
        mensaje: "Datos del producto inválidos"
      });
    }

    const db = obtenerDB();

    const resultado = await db.collection("productos").updateOne(
      { _id: new ObjectId(id) },
      { $set: datos }
    );

    if (resultado.matchedCount === 0) {
      return res.status(404).json({
        mensaje: "Producto no encontrado"
      });
    }

    const productoActualizado = await db
      .collection("productos")
      .findOne({ _id: new ObjectId(id) });

    return res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      producto: productoActualizado
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error al actualizar el producto"
    });
  }
});


 // DELETE - Eliminar un producto
router.delete("/:id", validarToken, validarAdmin, async (req, res) => {
  /* #swagger.tags = ['Productos']
     #swagger.summary = 'Eliminar un producto'
     #swagger.security = [{ "Bearer": [] }]
     #swagger.parameters['id'] = {
       in: 'path',
       required: true,
       type: 'string',
       description: 'ID del producto en MongoDB'
     }
  */

  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: "ID de producto inválido"
      });
    }

    const db = obtenerDB();

    const resultado = await db
      .collection("productos")
      .deleteOne({ _id: new ObjectId(id) });

    if (resultado.deletedCount === 0) {
      return res.status(404).json({
        mensaje: "Producto no encontrado"
      });
    }

    return res.status(200).json({
      mensaje: "Producto eliminado correctamente"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error al eliminar el producto"
    });
  }
});

export default router;

