import jwt from "jsonwebtoken"
import { configJwt } from "../utils/config.js"

const getTokenFromRequest = (req) => {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith("Bearer ")) {
        return authHeader.split(" ")[1]
    }
    return req.cookies?.token
}

export class adminController {
    constructor({ userModel, bookModel, categoryModel, orderModel }) {
        this.userModel = userModel
        this.bookModel = bookModel
        this.categoryModel = categoryModel
        this.orderModel = orderModel
    }

    register = async (req, res) => {
        try {
            const { nombre, email, password } = req.body
            if (!nombre || !email || !password) {
                return res.status(400).json({ error: "Faltan datos requeridos" })
            }

            const adminExists = await this.userModel.existsAdmin()
            if (adminExists) {
                const token = getTokenFromRequest(req)
                if (!token) {
                    return res.status(401).json({ error: "Token de administrador requerido" })
                }

                let decoded
                try {
                    decoded = jwt.verify(token, configJwt)
                } catch (error) {
                    console.log(error)
                    return res.status(401).json({ error: "Token inválido" })
                }

                if (decoded.rol !== "admin") {
                    return res.status(403).json({ error: "Solo administradores pueden registrar nuevos administradores" })
                }
            }

            const admin = await this.userModel.create({ nombre, email, password, rol: "admin" })
            return res.status(201).json(admin)
        } catch (error) {
            console.log(error)
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "Email ya registrado" })
            }
            return res.status(500).json({ error: "Error al registrar el administrador" })
        }
    }

    getUsers = async (req, res) => {
        try {
            const users = await this.userModel.getAll()
            return res.json(users)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener los usuarios" })
        }
    }

    updateUserRole = async (req, res) => {
        try {
            const { id } = req.params
            const { rol } = req.body
            if (!rol || !["admin", "cliente"].includes(rol)) {
                return res.status(400).json({ error: "Rol inválido" })
            }

            const updated = await this.userModel.updateRole(id, rol)
            if (!updated) {
                return res.status(404).json({ error: "Usuario no encontrado" })
            }
            return res.json({ message: "Rol actualizado correctamente" })
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al actualizar el rol del usuario" })
        }
    }

    getBooks = async (req, res) => {
        try {
            const { categoria } = req.query
            const books = await this.bookModel.getAll({ categoria })
            return res.json(books)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener los libros" })
        }
    }

    createBook = async (req, res) => {
        try {
            const { titulo, autor, isbn, precio, stock, descripcion, imagen_url, categorias } = req.body
            if (!titulo || !autor || !isbn || precio == null || stock == null) {
                return res.status(400).json({ error: "Faltan datos requeridos para crear el libro" })
            }

            const book = await this.bookModel.create({ titulo, autor, isbn, precio, stock, descripcion, imagen_url, categorias })
            return res.status(201).json(book)
        } catch (error) {
            console.log(error)
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "ISBN ya registrado" })
            }
            return res.status(500).json({ error: "Error al crear el libro" })
        }
    }

    updateBook = async (req, res) => {
        try {
            const { id } = req.params
            const fields = req.body
            const updated = await this.bookModel.update(id, fields)
            if (!updated) {
                return res.status(404).json({ error: "Libro no encontrado o sin cambios" })
            }
            return res.json({ message: "Libro actualizado correctamente" })
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al actualizar el libro" })
        }
    }

    deleteBook = async (req, res) => {
        try {
            const { id } = req.params
            const deleted = await this.bookModel.delete(id)
            if (!deleted) {
                return res.status(404).json({ error: "Libro no encontrado" })
            }
            return res.json({ message: "Libro eliminado correctamente" })
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al eliminar el libro" })
        }
    }

    getCategories = async (req, res) => {
        try {
            const categories = await this.categoryModel.getAll()
            return res.json(categories)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener las categorías" })
        }
    }

    createCategory = async (req, res) => {
        try {
            const { nombre } = req.body
            if (!nombre) {
                return res.status(400).json({ error: "Nombre de categoría requerido" })
            }
            const category = await this.categoryModel.create({ nombre })
            return res.status(201).json(category)
        } catch (error) {
            console.log(error)
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "Categoría ya existe" })
            }
            return res.status(500).json({ error: "Error al crear la categoría" })
        }
    }

    getOrders = async (req, res) => {
        try {
            const orders = await this.orderModel.getAll()
            return res.json(orders)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener los pedidos" })
        }
    }

    getOrderById = async (req, res) => {
        try {
            const { id } = req.params
            const order = await this.orderModel.getById(id)
            if (!order) {
                return res.status(404).json({ error: "Pedido no encontrado" })
            }
            return res.json(order)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener el pedido" })
        }
    }

    getOverview = async (req, res) => {
        try {
            const users = await this.userModel.getAll()
            const books = await this.bookModel.getAll({})
            const orders = await this.orderModel.getAll()
            const totalAdmins = users.filter(u => u.rol === "admin").length
            const totalClientes = users.filter(u => u.rol === "cliente").length
            return res.json({
                totalUsuarios: users.length,
                totalAdmins,
                totalClientes,
                totalLibros: books.length,
                totalPedidos: orders.length
            })
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener el resumen de negocio" })
        }
    }
}
