const { Schema, model } = require("mongoose");

const ArticuloShema = Schema({

    titulo: {
        type: String,
        required: true
    },

    contenido:{
        type: String,
        required: true
    },

    fecha:{
        type: Date,
        default: Date.now()
    },

    imagen:{
        type: String,
        default: "default.png"
    }
})

module.exports = model("Articulo", ArticuloShema,"articulos");
// como coleccion pilla el tercer parametro (Si se lo pones) o el primero en minusculas con una s al final ej articulo