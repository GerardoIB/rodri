import { connection } from "../db/configDb.js";
import bcrypt from "bcrypt"

export class UserModel {
    static async getById(id) {
        const [rows] = await connection.query(
            "SELECT id, nombre, email, rol, creado_at FROM usuarios WHERE id = ?",
            [id]
        );
        return rows[0] || null;
    }

    static async getAll() {
        const [rows] = await connection.query(
            "SELECT id, nombre, email, rol, creado_at FROM usuarios"
        );
        return rows;
    }

    static async updateRole(id, rol) {
        const [result] = await connection.query(
            "UPDATE usuarios SET rol = ? WHERE id = ?",
            [rol, id]
        );
        return result.affectedRows > 0;
    }

    static async getByEmail(email) {
        const [rows] = await connection.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [email]
        );
        return rows[0] || null;
    }

    static async existsAdmin() {
        const [rows] = await connection.query(
            "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'admin'"
        );
        return rows[0]?.total > 0;
    }

    static async create({ nombre, email, password, rol = 'cliente' }) {
        const passwordHash = await bcrypt.hash(password, 10)
        const [result] = await connection.query(
            "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
            [nombre, email, passwordHash, rol]
        );
        return { id: result.insertId, nombre, email, rol };
    }

    static async login({email , password}){
        const user = await this.getByEmail(email)
        if (!user) throw new Error("Usuario no encontrado")
            
        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) throw new Error("Usuario o contraseña incorrecta")
        return user;
    }
}