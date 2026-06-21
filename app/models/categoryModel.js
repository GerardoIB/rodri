import { connection } from "../db/configDb.js";

export class CategoryModel {
    static async getAll() {
        const [rows] = await connection.query("SELECT * FROM categorias");
        return rows;
    }

    static async create({ nombre }) {
        const [result] = await connection.query(
            "INSERT INTO categorias (nombre) VALUES (?)",
            [nombre]
        );
        return { id: result.insertId, nombre };
    }
}