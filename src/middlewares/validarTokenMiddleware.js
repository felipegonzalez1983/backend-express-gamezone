import jwt from "jsonwebtoken";

export const validarToken = (req, res, next) => {

  const authHeader = req.headers.authorization;

  // Comprobar que se proporcionó un token
  if (!authHeader) {
    return res.status(401).json({
      mensaje: "Token no proporcionado"
    });
  }

  // Validar el formato Bearer
  const partes = authHeader.split(" ");

  if (
    partes.length !== 2 ||
    partes[0].toLowerCase() !== "bearer" ||
    !partes[1]
  ) {
    return res.status(401).json({
      mensaje: "Formato de token incorrecto"
    });
  }

  const token = partes[1];

  try {

    // Verificar la firma y vigencia del JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    // Guardar usuario autenticado
    req.user = decoded;

    // Continuar con la solicitud
    next();

  } catch (error) {

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        mensaje: "Token expirado"
      });
    }

    return res.status(401).json({
      mensaje: "Token inválido"
    });

  }

};