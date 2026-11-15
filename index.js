
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { readFileSync } from "node:fs";
import dotenv from "dotenv";

import authRouter from "./src/routes/authRoutes.js";
import testRouter from "./src/routes/testRoutes.js";
import { conectarDB } from "./src/config/database.js";
import productosRouter from "./src/routes/productosRoutes.js";


// Cargar variables del archivo .env
dotenv.config();

const app = express();

// Configuración de Express
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

// Rutas originales del profesor
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/test", testRouter);
// NUEVA RUTA GAMEZONE
app.use("/api/v1/productos", productosRouter);


// Documentación Swagger
const swaggerFile = JSON.parse(
  readFileSync("./swagger-output.json", "utf8")
);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerFile)
);

// Puerto del servidor
const PORT = process.env.PORT || 3000;

// Primero conectar MongoDB, después iniciar Express
async function iniciarServidor() {
  try {
    await conectarDB();

    app.listen(PORT, () => {
      console.log("=================================");
      console.log("✅ GAMEZONE BACKEND INICIADO");
      console.log(`🚀 Servidor: http://localhost:${PORT}`);
      console.log(`📚 Swagger: http://localhost:${PORT}/api-docs`);
      console.log("✅ MongoDB Atlas conectado");
      console.log("=================================");
    });
  } catch (error) {
    console.error("❌ Error al iniciar GAMEZONE:", error.message);
    process.exit(1);
  }
}

iniciarServidor();
