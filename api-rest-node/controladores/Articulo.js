const Articulo = require("../modelos/Articulo");
const fs = require("fs");
const { validarArticulo } = require("../helpers/validar");
const path = require("path");

const prueba = (req, res) => {
  return res.status(200).json({
    mensaje: "Soy una accion de prueba en mi controlador de articulos",
  });
};

const curso = async (req, res) => {
  console.log("Se ha ejecutado el endpoint probando");

  return res.status(200).json([
    {
      curso: "Master en React",
      autor: "ElPepe",
      url: "elpepe.es/master-react",
    },
    {
      curso: "Master en React",
      autor: "ElPepe",
      url: "elpepe.es/master-react",
    },
  ]);
};

const crear = (req, res) => {
  // Recoger parametros por post a guardar
  let parametros = req.body;

  // Validar datos
  try {
    validarArticulo(parametros);
  } catch (error) {
    return res.status(400).json({
      status: "error",
      mensaje: "faltan datos por enviar",
    });
  }

  // Crear el objeto a guardar
  const articulo = new Articulo(parametros);

  // Asignar valores a objeto basado en el modelo (manual o automatico)

  // Guardar el articulo en la base de datos
  articulo
    .save()
    .then((articuloGuardado) => {
      return res.status(200).json({
        status: "success",
        articulo: articuloGuardado,
        mensaje: "Articulo guardado",
      });
    })
    .catch((error) => {
      return res.status(400).json({
        status: "error",
        mensaje: "No se ha guardado el articulo",
        error: error.message,
      });
    });

  // Devolver el resultado
};

const listar = (req, res) => {
  consulta = Articulo.find({});
  if (req.params.ultimos) {
    consulta.limit(3);
  }

  consulta
    .sort({ fecha: -1 })
    .then((articulos) => {
      if (!articulos || articulos.length === 0) {
        return res.status(404).json({
          status: "error",
          mensaje: "No se han encontrado articulos",
        });
      }

      return res.status(200).json({
        status: "success",
        parametro: req.params.ultimos,
        contador: articulos.length,
        articulos,
      });
    })
    .catch((error) => {
      return res.status(500).json({
        status: "error",
        mensaje: "Error al buscar articulos",
        error: error.message,
      });
    });
};

const uno = (req, res) => {
  const id = req.params.id;

  Articulo.findById(id)
    .then((articulo) => {
      if (!articulo) {
        return res.status(404).json({
          status: "error",
          mensaje: "No se ha encontrado el articulo",
        });
      }

      return res.status(200).json({
        status: "success",
        articulo,
      });
    })
    .catch((error) => {
      return res.status(400).json({
        status: "error",
        mensaje: "Id no válido o error al buscar",
        error: error.message,
      });
    });
};

const borrar = (req, res) => {
  let articuloId = req.params.id;

  Articulo.findOneAndDelete({ _id: articuloId })
    .then((articuloBorrado) => {
      if (!articuloBorrado) {
        return res.status(400).json({
          statuss: "error",
          mensaje: "error al borrar",
        });
      }

      return res.status(200).json({
        status: "success",
        articulo: articuloBorrado,
        mensaje: "Metodo de borrar",
      });
    })
    .catch((error) => {
      return res.status(400).json({
        status: "error",
        mensaje: "error al borrar",
      });
    });
};

const editar = (req, res) => {
  let articuloId = req.params.id;

  let parametros = req.body;
  try {
    validarArticulo(parametros);
  } catch (error) {
    return res.status(400).json({
      status: "error",
      mensaje: "faltan datos por enviar",
    });
  }

  Articulo.findOneAndUpdate({ _id: articuloId }, parametros, { new: true })
    .then((datosActualizados) => {
      if (!datosActualizados) {
        return res.status(500).json({
          status: "error",
          mensaje: "error al actualizar",
        });
      }

      return res.status(200).json({
        status: "success",
        articulo: datosActualizados,
      });
    })
    .catch((error) => {
      return res.status(500).json({
        status: "error",
        mensaje: "error al actualizar",
      });
    });
};

const subir = (req, res) => {
  //Configurar multer

  // Recoger el fichero de imagen subido
  if (!req.file) {
    return res.status(400).json({
      error: "error",
      mensaje: "imagen invalida",
    });
  }

  // Nombre del archivo
  let nombreArchivo = req.file.originalname;
  let archivoSplit = nombreArchivo.split("\.");
  let archivoExtension = archivoSplit[1];

  // Comprobar extension correcta
  if (
    archivoExtension != "png" &&
    archivoExtension != "jpg" &&
    archivoExtension != "jpeg" &&
    archivoExtension != "gif"
  ) {
    // Borrar archivo y dar respuesta
    fs.unlink(req.file.path, (error) => {
      return res.status(400).json({
        status: "error",
        mensaje: "imagen invalida",
      });
    });
  } else {
    let articuloId = req.params.id;

    Articulo.findOneAndUpdate(
      { _id: articuloId },
      { imagen: req.file.filename },
      { returnDocument: "after" },
    ).then((datosActualizados) => {
      if (!datosActualizados) {
        return res.status(500).json({
          status: "error",
          mensaje: "error al actualizar",
        });
      }

      return res.status(200).json({
        status: "success",
        articulo: datosActualizados,
        fichero: req.file,
      });
    });
  }
  // Si todo va bien, actualizar el articulo

  // Devolver respuesta
};

const imagen = (req, res) => {
  let fichero = req.params.fichero;
  let rutaFisica = "./imagenes/articulos/" + fichero;

  fs.stat(rutaFisica, (error, existe) => {
    if (existe) {
      return res.sendFile(path.resolve(rutaFisica));
    } else {
      return res.status(404).json({
        status: "error",
        mensaje: "La imagen no existe",
      });
    }
  });
};

const buscador = (req, res) => {
  // Sacar el string de busqueda
  let busqueda = req.params.busqueda;

  // Find OR
  Articulo.find({
    $or: [
      { titulo: { $regex: busqueda, $options: "i" } },
      { contenido: { $regex: busqueda, $options: "i" } },
    ],
  }).sort({ fecha: -1 })
    .then((articulosEncontrados) => {
      if (!articulosEncontrados || articulosEncontrados.length === 0) {
        return res.status(404).json({
          status: "error",
          mensaje: "No se han encontrado articulos",
        });
      }

      return res.status(200).json({
        status: "success",
        articulos: articulosEncontrados,
      });
    })
    .catch((error) => {
      return res.status(500).json({
        status: "error",
        mensaje: "Error al buscar articulos",
        error: error.message,
      });
    });
};
module.exports = {
  prueba,
  curso,
  crear,
  listar,
  uno,
  borrar,
  editar,
  subir,
  imagen,
  buscador,
};
