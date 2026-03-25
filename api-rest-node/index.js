// Importamos la conexion a la base de datos
const { connection } = require("./database/connection");
const express = require("express");
const cors = require("cors")

// Inicializar app
console.log("BomDia");

// Conectar a la base de datos
connection();

// Crear servidor Node
const app = express();
const puerto = 3900

// Configurar cors
app.use(cors());

// Convertir body a objeto js
app.use(express.json());    // recibir datos con content-type app/json
app.use(express.urlencoded({extended:true}))    // form url-encoded

// Crear rutas
const rutas_articulo = require("./rutas/Articulo")
// Cargo las rutas
app.use("/api", rutas_articulo)
app.get("/probando", rutas_articulo)

//rutas prueba hardcodeadas
app.get("/", (req, res) => {
    return res.status(200).send(
        "<h1>Empezando a crear un api rest con node </h1>"
    );
})

// Crear servidor y escuchar peticiones
app.listen(puerto, () => {
    console.log("Servidor corriendo en el puerto " + puerto)
})
