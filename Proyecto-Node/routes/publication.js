const express = require("express");
const router = express.Router();
const publicationController = require("../controllers/publication");
const {auth} = require("../middlewares/auth")

// Definir rutas
router.get("/prueba-publication", publicationController.pruebaPublication);
router.post("/save", auth, publicationController.save);
router.get("/detail/:id", auth, publicationController.detail);
router.delete("/delete/:id", auth, publicationController.deletePublication)
router.get("/list", auth, publicationController.listPublication)
router.get("/list/:id", auth, publicationController.listPublication)



//Exportar router
module.exports = router