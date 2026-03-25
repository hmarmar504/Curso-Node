const Publication = require("../models/publication");

//Acciones de prueba
const pruebaPublication = (req, res) => {
  return res.status(200).send({
    message: "Mensaje enviado desde: controllers/publication.js",
  });
};

// Guardar publicacion
const save = (req, res) => {
  // Recoger datos del body
  const params = req.body;

  // Si no llegan dar respuesta
  if (!params.text) {
    return res.status(400).send({
      status: "error",
      message: "No se ha introducido texto",
    });
  }

  // Crear y rellenar el objeto del modelo
  let newPublication = new Publication(params);
  newPublication.user = req.user.id;

  // Guardar objeto en bbdd
  newPublication
    .save()
    .then((publicacionStored) => {
      if (!publicacionStored) {
        return res.status(400).send({
          status: "error",
          message: "no se ha encontrado publicacion",
        });
      }

      return res.status(200).send({
        status: "success",
        message: "se ha guardado la publicacion",
        publicacionStored,
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "no se ha podido guardar la publicacion",
      });
    });

  // Devolver respuesta
};

// Sacar una publicacion
const detail = (req, res) => {
  // Sacar id publicacion de la url
  const publicationId = req.params.id;

  // Find con la id
  Publication.findById(publicationId)
    .then((publicationStored) => {
      if (!publicationStored) {
        return res.status(400).send({
          status: "error",
          message: "faltan datos de busqueda",
        });
      }
      return res.status(200).send({
        status: "success",
        publicationStored,
      });
    })
    .catch((error) => {
      return res.status(400).send({
        status: "error",
        message: "No se ha encontrado la publicacion",
      });
    });
};

// Eliminar publicaciones
const deletePublication = async (req, res) => {
  // Coger el id de la publicacion
  const publicationId = req.params.id;
  Publication.findById(publicationId)
    .then((publicationToDelete) => {
        if(!publicationToDelete) return res.status(400).send({status: "error", message: "No se ha encontrado la publicacion"})
      if (publicationToDelete.user != req.user.id) {
        return res.status(400).send({
          status: "error",
          message: "no tienes permisos para borrar esta publicacion",
        });
      }

      Publication.findOneAndDelete({
        _id: publicationId,
      }).then((publicationDeleted) => {
        return res.status(200).send({
          status: "success",
          message: "publicacion eliminada",
        });
      });
    })

    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "no se ha podido borrar la publicacion",
        problema: error.message
      });
    });
};

// Listar todas las publicaciones
const listPublication = (req,res) => {
    // Coger el id de el usuario
    let userId = req.params.id || req.user.id;

    // Buscar las publicaciones del usuario
    Publication.find({
        user: userId
    })
    .then((publicaciones) => {
      if(!publicaciones || publicaciones.length < 1){
        return res.status(400).send({
          status: "error",
          message: "No se han encontrado publicaciones"
        })
      }

      return res.status(200).send({
        publicaciones
      })
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "Error al buscar publicaciones"
      })
    })
}

// Listar publicaciones de un usuario

// Subir ficheros

// Devolver archivos multimedia (imagenes)

//Exportar acciones
module.exports = {
  pruebaPublication,
  save,
  detail,
  deletePublication,
  listPublication,
};
