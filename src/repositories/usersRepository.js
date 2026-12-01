import bcrypt from "bcrypt";
import { obtenerDB } from "../config/database.js";

export const obtenerUsuarioPorEmailYContrasena =
  async (email, password) => {

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return null;
    }

    const db = obtenerDB();

    const usuario = await db
      .collection("usuarios")
      .findOne({
        email: email.trim().toLowerCase(),
        activo: true
      });

    if (!usuario || !usuario.passwordHash) {
      return null;
    }

    const passwordValida = await bcrypt.compare(
      password,
      usuario.passwordHash
    );

    if (!passwordValida) {
      return null;
    }

    return {
      id: usuario._id.toString(),
      email: usuario.email,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      rol: usuario.rol
    };

  };