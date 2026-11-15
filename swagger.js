
import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "GAMEZONE API REST",
    description:
      "API REST de GAMEZONE desarrollada con Node.js, Express y MongoDB Atlas",
    version: "1.0.0",
  },
  host: "localhost:3000",
  schemes: ["http"],
  securityDefinitions: {
  Bearer: {
    type: "apiKey",
    name: "Authorization",
    in: "header",
    description: "Ingresar: Bearer seguido de tu token JWT"
  }
},
};

const outputFile = "./swagger-output.json";

// Punto de entrada de las rutas de Express
const endpointsFiles = ["./index.js"];

// Generar documentación Swagger
swaggerAutogen()(outputFile, endpointsFiles, doc);
