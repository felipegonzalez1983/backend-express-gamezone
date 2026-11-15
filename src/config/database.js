
import { MongoClient } from "mongodb";

let client;
let database;

export async function conectarDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Falta MONGODB_URI en el archivo .env");
  }

  client = new MongoClient(uri);
  await client.connect();

  database = client.db("gamezone");
  await database.command({ ping: 1 });

  console.log("✅ MongoDB Atlas conectado correctamente");
  return database;
}

export function obtenerDB() {
  if (!database) {
    throw new Error("MongoDB todavía no está conectado");
  }

  return database;
}
