import express from "express"
import { requireAdmin } from "../middlware/authMiddleware.js"

export function adminRoutes(adminController) {
    const router = express.Router()

    router.post("/register", adminController.register)

    router.use(requireAdmin)

    router.get("/users", adminController.getUsers)
    router.patch("/users/:id/role", adminController.updateUserRole)

    router.get("/books", adminController.getBooks)
    router.post("/books", adminController.createBook)
    router.patch("/books/:id", adminController.updateBook)
    router.delete("/books/:id", adminController.deleteBook)

    router.get("/categories", adminController.getCategories)
    router.post("/categories", adminController.createCategory)

    router.get("/orders", adminController.getOrders)
    router.get("/orders/:id", adminController.getOrderById)

    router.get("/overview", adminController.getOverview)

    return router
}
