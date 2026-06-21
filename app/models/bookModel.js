import { connection } from "../db/configDb.js";

export class BookModel {
    static async getAll({ categoria }) {
        if (categoria) {
            // Filtra libros por nombre de categoría
            const [rows] = await connection.query(
                `SELECT l.* FROM libros l 
                 INNER JOIN libro_categorias lc ON l.id = lc.libro_id
                 INNER JOIN categorias c ON lc.categoria_id = c.id
                 WHERE c.nombre = ?`, 
                [categoria]
            );
            return rows;
        }

        const [rows] = await connection.query("SELECT * FROM libros");
        return rows;
    }

    static async getById(id) {
        const [rows] = await connection.query("SELECT * FROM libros WHERE id = ?", [id]);
        return rows[0] || null;
    }

    static async create({ titulo, autor, isbn, precio, stock, descripcion, imagen_url, categorias = [] }) {
        // Iniciamos una transacción porque guardaremos en 'libros' y en 'libro_categorias'
        await connection.beginTransaction();

        try {
            const [result] = await connection.query(
                `INSERT INTO libros (titulo, autor, isbn, precio, stock, descripcion, imagen_url) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [titulo, autor, isbn, precio, stock, descripcion, imagen_url]
            );

            const libroId = result.insertId;

            // Si se enviaron IDs de categorías, las asociamos al libro
            if (categorias.length > 0) {
                const values = categorias.map(catId => [libroId, catId]);
                await connection.query(
                    "INSERT INTO libro_categorias (libro_id, categoria_id) VALUES ?",
                    [values] // mysql2 requiere que sea un array tridimensional para inserts múltiples
                );
            }

            await connection.commit();
            return { id: libroId, titulo, autor, isbn, precio, stock };
        } catch (error) {
            await connection.rollback();
            throw error;
        }
    }

    static async update(id, fields) {
        // Dinámicamente actualiza solo los campos enviados
        const keys = Object.keys(fields);
        if (keys.length === 0) return false;

        const setClause = keys.map(key => `${key} = ?`).join(", ");
        const values = Object.values(fields);

        const [result] = await connection.query(
            `UPDATE libros SET ${setClause} WHERE id = ?`,
            [...values, id]
        );
        return result.affectedRows > 0;
    }

    static async delete(id) {
        const [result] = await connection.query("DELETE FROM libros WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }
}