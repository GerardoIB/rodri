import { connection } from "../db/configDb.js";

export class OrderModel {
    static async getAll() {
        const [rows] = await connection.query(
            "SELECT id, usuario_id, total, estado, creado_at FROM pedidos ORDER BY creado_at DESC"
        );
        return rows;
    }

    static async getById(id) {
        const [orderRows] = await connection.query("SELECT * FROM pedidos WHERE id = ?", [id]);
        if (orderRows.length === 0) return null;

        const [detailRows] = await connection.query(
            `SELECT pd.*, l.titulo FROM pedido_detalles pd
             INNER JOIN libros l ON pd.libro_id = l.id
             WHERE pd.pedido_id = ?`, 
            [id]
        );

        return {
            ...orderRows[0],
            detalles: detailRows
        };
    }

    static async create({ usuario_id, carrito }) {
        // Carrito debe ser un array de objetos: [{ libro_id: 1, cantidad: 2, precio_unitario: 15.99 }]
        await connection.beginTransaction();

        try {
            // 1. Calcular el total acumulado
            const total = carrito.reduce((acc, item) => acc + (item.precio_unitario * item.cantidad), 0);

            // 2. Insertar la cabecera del pedido
            const [orderResult] = await connection.query(
                "INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)",
                [usuario_id, total]
            );
            const pedidoId = orderResult.insertId;

            // 3. Procesar cada artículo del carrito
            for (const item of carrito) {
                // Verificar y restar stock en la base de datos
                const [libroRows] = await connection.query("SELECT stock FROM libros WHERE id = ?", [item.libro_id]);
                const libro = libroRows[0];

                if (!libro || libro.stock < item.cantidad) {
                    throw new Error(`Stock insuficiente o libro no encontrado para el ID: ${item.libro_id}`);
                }

                // Restar stock del libro
                await connection.query(
                    "UPDATE libros SET stock = stock - ? WHERE id = ?",
                    [item.cantidad, item.libro_id]
                );

                // Insertar el detalle del pedido
                await connection.query(
                    "INSERT INTO pedido_detalles (pedido_id, libro_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)",
                    [pedidoId, item.libro_id, item.cantidad, item.precio_unitario]
                );
            }

            await connection.commit();
            return { id: pedidoId, usuario_id, total, estado: 'pendiente' };
            
        } catch (error) {
            await connection.rollback();
            throw error; // Lanza el error para que el controlador en Express lo capture
        }
    }
}