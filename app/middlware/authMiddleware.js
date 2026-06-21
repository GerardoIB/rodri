import jwt from "jsonwebtoken"
import { configJwt } from "../utils/config.js"

const getToken = (req) => {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith("Bearer ")) return authHeader.split(" ")[1]
    return req.cookies?.token
}

export const requireAdmin = (req, res, next) => {
    const token = getToken(req)
    if (!token) return res.status(401).json({ error: "Token de administrador requerido" })

    try {
        const decoded = jwt.verify(token, configJwt)
        if (decoded.rol !== "admin") {
            return res.status(403).json({ error: "Solo administradores pueden acceder" })
        }
        req.user = decoded
        next()
    } catch (error) {
        console.log(error)
        return res.status(401).json({ error: "Token inválido" })
    }
}
