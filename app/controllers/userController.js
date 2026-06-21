import { configJwt } from "../utils/config.js"
import jwt from "jsonwebtoken"
export class userController {
    constructor({ userModel, bookModel }){
        this.userModel = userModel
        this.bookModel = bookModel
    }

    register = async (req, res) => {
        try {
            const { nombre, email, password } = req.body
            const user = await this.userModel.create({ nombre, email, password })
            res.status(201).json(user)
        } catch (error) {
            console.log(error)
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "Email ya registrado" })
            }
            res.status(500).json({ error: "Error al registrar el usuario" })
        }
    }

    login = async (req, res) => {
        try {
            const { email, password } = req.body
            const user = await this.userModel.login({ email, password })
            if (!user) return res.status(401).json({ error: "Usuario o contraseña incorrecta" })
            const token = jwt.sign({ id: user.id, rol: user.rol, name: user.nombre }, configJwt, { expiresIn: "1h" })
            res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" })
            return res.json({ token })
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Error al iniciar sesión" })
        }
    }

    verifyToken = (req, res) => {
        const authHeader = req.headers.authorization
        const token = authHeader?.split(" ")[1] || req.cookies?.token
        if (!token) return res.status(401).json({ error: "Token no proporcionado" })
        try {
            const decoded = jwt.verify(token, configJwt)
            return res.json({ id: decoded.id, rol: decoded.rol, name: decoded.name })
        } catch (error) {
            console.log(error)
            res.status(401).json({ error: "Token inválido" })
        }
    }

    listBooks = async (req, res) => {
        try {
            const { categoria } = req.query
            const books = await this.bookModel.getAll({ categoria })
            return res.json(books)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener los libros" })
        }
    }

    getBookById = async (req, res) => {
        try {
            const { id } = req.params
            const book = await this.bookModel.getById(id)
            if (!book) return res.status(404).json({ error: "Libro no encontrado" })
            return res.json(book)
        } catch (error) {
            console.log(error)
            return res.status(500).json({ error: "Error al obtener el libro" })
        }
    }
}