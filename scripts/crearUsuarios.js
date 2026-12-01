import "dotenv/config";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import {
  conectarDB,
  obtenerDB
} from "../src/config/database.js";

async function crearUsuarios() {
  try {

    await conectarDB();

    const db = obtenerDB();

    const coleccion = db.collection("usuarios");

    await coleccion.createIndex(
      { email: 1 },
      { unique: true }
    );

    const usuarios = [
      {
        email: "admin@gamezone.cl",
        nombre: "Admin",
        apellido: "Gamezone",
        rol: "admin"
      },
      {
        email: "cliente@gamezone.cl",
        nombre: "Cliente",
        apellido: "Gamezone",
        rol: "cliente"
      }
    ];

    for (const usuario of usuarios) {

      const existente = await coleccion.findOne({
        email: usuario.email
      });

      if (existente) {
        console.log(
          "Usuario ya existe:", usuario.email
        );
        continue;
      }

      const password =
        randomBytes(18).toString("base64url");

      const passwordHash =
        await bcrypt.hash(password, 10);

      await coleccion.insertOne({
        ...usuario,
        passwordHash,
        activo: true,
        fechaCreacion: new Date()
      });

      console.log("--------------------------");
      console.log("Usuario creado correctamente");
      console.log("Correo:", usuario.email);
      console.log("Rol:", usuario.rol);
      console.log("Contraseña temporal:", password);
      console.log("--------------------------");

    }

    console.log("Proceso finalizado correctamente");

    process.exit(0);

  } catch (error) {

    console.error(
      "Error al crear usuarios:",
      error.message
    );

    process.exit(1);

  }
}

crearUsuarios();