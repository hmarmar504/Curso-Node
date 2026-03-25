// Importar dependencias y modulos
const user = require("../models/user");
const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("../services/jwt");
const mongoosePagination = require("mongoose-pagination");
const fs = require("fs");
const path = require("path");
const followService = require("../services/followService")

//Acciones de prueba
const pruebaUser = (req, res) => {
  return res.status(200).send({
    message: "Mensaje enviado desde: controllers/user.js",
    usuario: req.user,
  });
};

// Registro
const register = (req, res) => {
  // Recoger datos de la peticion
  let params = req.body;

  // Comprobar que me llegan bien (+ validacion)
  if (!params.name || !params.email || !params.password || !params.nick) {
    return res.status(400).json({
      status: "error",
      message: "Faltan datos por enviar",
    });
  }

  //Crear objeto usuario
  let userToSave = new User(params);

  // Control usuarios duplicados
  User.find({
    $or: [
      { email: userToSave.email.toLowerCase() },
      { nick: userToSave.nick.toLowerCase() },
    ],
  })
    .then((users) => {
      if (users && users.length >= 1) {
        return res.status(200).json({
          status: "success",
          message: "el usuario ya existe",
        });
      }

      // Cifrar contraseña
      bcrypt
        .hash(userToSave.password, 10)
        .then((pwd) => {
          userToSave.password = pwd;

          // Guardar usuario en la bbdd
          return userToSave.save();
        })
        .then((userStored) => {
          return res.status(200).json({
            status: "success",
            message: "Usuario registrado",
            user: userStored,
          });
        })
        .catch((error) => {
          return res.status(500).json({
            status: "error",
            message: "Error al registrar el usuario",
            error: error.message,
          });
        });
    })
    .catch((error) => {
      return res.status(500).json({
        status: "error",
        message: "error en la consulta de usuarios",
        error: error.message,
      });
    });
};

// Inicio de sesion
const login = (req, res) => {
  // Recoger parametros body
  const params = req.body;

  if (!params.email || !params.password) {
    return res.status(400).send({
      status: "error",
      message: "faltan datos por enviar",
    });
  }

  // Buscar en la bbdd si existe
  User.findOne({ email: params.email })
    //.select({password: 0, created_at: 0, role:0})
    .then((user) => {
      if (!user) {
        return res.status(404).send({
          status: "error",
          message: "No existe el usuario",
        });
      }

      // Comprobar su contraseña
      let pwd = bcrypt.compareSync(params.password, user.password);
      if (!pwd) {
        return res.status(400).send({
          status: "error",
          message: "No te has identificado correctamente",
        });
      }

      // Conseguir token
      const token = jwt.createToken(user);

      // Devolver datos del usuario
      return res.status(200).send({
        status: "success",
        message: "Te has identificado correctamente",
        user: {
          id: user._id,
          user: user.name,
          nick: user.nick,
        },
        token,
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "Error en la consulta",
        error: error.message,
      });
    });
};

// Consultar datos usuario
const profile = (req, res) => {
  // Recibir parametro id de usuario por la url
  const id = req.params.id;

  // Consulta para sacar datos del usuario
  User.findOne({ _id: id })
    .select({ password: 0, role: 0 })
    .then( async (userProfile) => {
      if (!userProfile) {
        return res.status(404).send({
          status: "error",
          message: "No se ha encontrado el ususario",
        });
      }
      // Info de seguimiento
      const followInfo = await followService.followThisUser(req.user.id, id)

      // Devolver el resultado
      return res.status(200).send({
        status: "success",
        message: "Todo correcto",
        user: userProfile,
        following: followInfo.following,
        follower: followInfo.follower
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "error en la consulta",
      });
    });
};

// Listado de usuarios
const list = (req, res) => {
  // Controlar en que pagina estamos
  let page = 1;
  if (req.params.page) {
    page = req.params.page;
  }
  page = parseInt(page);

  // Consulta con mongoose paginate
  let itemsPerPage = 5;

  User.find()
    .sort("_id")
    .paginate(page, itemsPerPage)
    .then(async(users) => {
      if (!users || users.length === 0) {
        return res.status(404).send({
          status: "error",
          message: "Error en la consulta",
        });
      }

      const followUserIds = await followService.followUserIds(req.user.id)


      return User.countDocuments().then((total) => {
        return res.status(200).send({
          status: "success",
          users,
          page,
          user_following: followUserIds.following,
          uset_follow_me: followUserIds.followers,
        });
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "Error en la consulta",
        error: error.message,
      });
    });
};

// Actualizar contenido del usuario
const update = (req, res) => {
  // Recoger info del usuario a actualizar
  const userIdentity = req.user;
  let userToUpdate = req.body;

  // Eliminar campos sobrantes
  delete userIdentity.iat;
  delete userIdentity.exp;
  delete userIdentity.role;
  delete userIdentity.image;

  // Comprobar si el usuario ya existe
  User.find({
    $or: [
      { email: userToUpdate.email.toLowerCase() },
      { nick: userToUpdate.nick.toLowerCase() },
    ],
  })
    .then((users) => {
      let userIsset = false;
      users.forEach((user) => {
        if (user && user._id != userIdentity.id) userIsset = true;
      });

      if (userIsset) {
        return res.status(200).json({
          status: "success",
          message: "el usuario ya existe",
        });
      }
      // Si existe contraseña la encriptamos y cambiamos
      if (userToUpdate.password) {
        return bcrypt.hash(userToUpdate.password, 10).then((pwd) => {
          userToUpdate.password = pwd;
          User.findByIdAndUpdate(userIdentity.id, userToUpdate, { new: true })
            .then((userUpdated) => {
              return res.status(200).send({
                status: "success",
                message: "update",
                user: userUpdated,
              });
            })
            .catch((error) => {
              return res.status(500).json({
                status: "error",
                message: "No se ha encontrado el usuario",
                error: error.message,
              });
            });
        });
      }
      // Buscar y actualizar los datos del usuario
      User.findByIdAndUpdate(userIdentity.id, userToUpdate, { new: true })
        .then((userUpdated) => {
          return res.status(200).send({
            status: "success",
            message: "update",
            user: userUpdated,
          });
        })
        .catch((error) => {
          return res.status(500).json({
            status: "error",
            message: "No se ha podido guardar el usuario",
            error: error.message,
          });
        });
    })
    .catch((error) => {
      return res.status(500).json({
        status: "error",
        message: "error en la consulta de usuarios",
        error: error.message,
      });
    });
};

// Subir imagen de avatar
const upload = (req, res) => {
  // Recoger el fichero de imagen y comprobar que existe
  if (!req.file) {
    return res.status(404).send({
      status: "error",
      message: "Peticion no incluye la imagen",
    });
  }

  // Conseguir el nombre del archivo
  let image = req.file.originalname;

  // Sacar la extension de larchivo
  const imageSplit = image.split("\.");
  const extension = imageSplit[1];

  // Comprobar extension
  if (
    extension != "png" &&
    extension != "jpg" &&
    extension != "jpeg" &&
    extension != "gif"
  ) {
    // Si no es correcta, borrar archivo
    const filePath = req.file.path;
    const fileDeleted = fs.unlinkSync(filePath);

    // Devolver respuesta negativa
    return res.status(400).send({
      status: "error",
      message: "Extension no valida",
      extension,
    });
  }
  // Si si es correcta guardar imagen en ddbb
  User.findByIdAndUpdate({ _id: req.user.id }, { image: req.file.filename })
    .then((userUpdated) => {
      if (!userUpdated) {
        return res.status(500).send({
          status: "error",
          message: "error en la subida del avatar",
        });
      }
      // Devolver respuesta
      return res.status(200).send({
        status: "success",
        user: userUpdated,
        file: req.file,
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "error en la subida del avatar",
        error: error.message,
      });
    });
};

// Consultar imagen de avatar
const avatar = (req, res) => {
  // Sacar el parametro de la url
  const file = req.params.file;

  // Montar el path real de la imagen
  const filePath = "./uploads/avatars/" + file;

  // Comprobar que existe
  fs.stat(filePath, (error, exists) => {
    if (!exists)
      return res.status(404).send({
        status: "error",
        message: "No existe la imagen",
      });

    return res.sendFile(path.resolve(filePath));
  });

  // Devolver un file
};

//Exportar acciones
module.exports = {
  pruebaUser,
  register,
  login,
  profile,
  list,
  update,
  upload,
  avatar,
};
