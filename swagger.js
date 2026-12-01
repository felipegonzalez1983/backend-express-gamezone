import swaggerAutogen from "swagger-autogen";
import fs from "node:fs";

const doc = {
  info: {
    title: "GAMEZONE API REST",
    description:
      "API REST de GAMEZONE desarrollada con Node.js, Express y MongoDB Atlas",
    version: "1.0.0"
  },

  basePath: "/",

  securityDefinitions: {
    Bearer: {
      type: "apiKey",
      name: "Authorization",
      in: "header",
      description: "Ingresar: Bearer seguido de tu token JWT"
    }
  }
};

const outputFile = "./swagger-output.json";

const endpointsFiles = ["./index.js"];

async function generarSwagger() {

  const resultado = await swaggerAutogen()(
    outputFile,
    endpointsFiles,
    doc
  );

  if (!resultado || !resultado.success) {
    throw new Error("No se pudo generar Swagger");
  }

  const swagger = JSON.parse(
    fs.readFileSync(outputFile, "utf8")
  );

  // Eliminar dirección y protocolo fijos
  delete swagger.host;
  delete swagger.schemes;

  fs.writeFileSync(
    outputFile,
    JSON.stringify(swagger, null, 2)
  );

  console.log("Swagger configurado para localhost y Render");

}

generarSwagger().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});