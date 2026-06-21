import express from "express"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"

import { userRoutes } from "./app/routes/userRoutes.js"
import { adminRoutes } from "./app/routes/adminRoutes.js"
import { UserModel } from "./app/models/userModel.js"
import { BookModel } from "./app/models/bookModel.js"
import { CategoryModel } from "./app/models/categoryModel.js"
import { OrderModel } from "./app/models/ordersModel.js"
import { userController } from "./app/controllers/userController.js"
import { adminController } from "./app/controllers/adminController.js"

dotenv.config()

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

const userCtrl = new userController({ userModel: UserModel, bookModel: BookModel })
const adminCtrl = new adminController({
  userModel: UserModel,
  bookModel: BookModel,
  categoryModel: CategoryModel,
  orderModel: OrderModel
})

app.use("/api/users", userRoutes(userCtrl))
app.use("/api/admin", adminRoutes(adminCtrl))

app.get("/", (req, res) => {
  res.json({ message: "API de librería funcionando" })
})

const createInitialAdmin = async () => {
  const adminExists = await UserModel.existsAdmin()
  if (adminExists) return

  const nombre = process.env.ADMIN_NAME || "Administrador"
  const email = process.env.ADMIN_EMAIL || "admin@libreria.com"
  const password = process.env.ADMIN_PASSWORD || "Admin123!"

  try {
    const admin = await UserModel.create({ nombre, email, password, rol: "admin" })
    console.log(`Admin inicial creado: ${admin.email}`)
  } catch (error) {
    console.error("No se pudo crear el admin inicial:", error)
  }
}

const startServer = async () => {
  await createInitialAdmin()
  app.listen(port, () => {
    console.log(`Servidor iniciado en http://localhost:${port}`)
  })
}

startServer()
