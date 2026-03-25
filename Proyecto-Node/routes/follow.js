const express = require("express");
const router = express.Router();
const followController = require("../controllers/follow");
const {auth} = require("../middlewares/auth");


// Definir rutas
router.get("/prueba-follow", followController.pruebaFollow);
router.post("/save", auth, followController.save);
router.delete("/unfollow/:id", auth, followController.unfollow)

router.get("/following", auth, followController.following);
router.get("/following/:id", auth, followController.following);

router.get("/followers", auth, followController.followers);
router.get("/followers/:id", auth, followController.followers);





//Exportar router
module.exports = router
