
export const validarAdmin = (req, res, next) => {
  // El usuario debe haber sido autenticado previamente
  if (!req.user) {
    return res.status(401).json({
      mensaje: "Debes iniciar sesión"
    });
  }

  // Comprobar que tenga el rol de administrador
  if (req.user.rol !== "admin") {
    return res.status(403).json({
      mensaje: "Acceso permitido solo a administradores"
    });
  }

  next();
};
