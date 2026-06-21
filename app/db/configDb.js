import { configDb } from "../utils/config.js";
import mysql from "mysql2/promise"

const urlConnection = process.env.urlConnection || configDb

export const connection = await mysql.createConnection(urlConnection)