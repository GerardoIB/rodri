import express from "express"

export function userRoutes(userController) {
    const router = express.Router()

    router.post("/register", userController.register)
    router.post("/login", userController.login)
    router.get("/verify", userController.verifyToken)

    router.get("/books", userController.listBooks)
    router.get("/books/:id", userController.getBookById)

    return router
}
