//Importar modelo
const Follow = require("../models/follow");
const User = require("../models/user");
const mogoosePaginate = require("mongoose-pagination");
const followService = require("../services/followService")

//Acciones de prueba
const pruebaFollow = (req, res) => {
  return res.status(200).send({
    message: "Mensaje enviado desde: controllers/follow.js",
  });
};

// Accion guardar un follow (accion de seguir)
const save = (req, res) => {
  // Conseguir datos por body
  const params = req.body;
  const usuarioSeguir = params.followed;

  // Sacar id del usuario identificado
  const usuarioIdentificado = req.user.id;
  // Comprobar que el follow no existe
  Follow.find({
    $and: [{ user: usuarioIdentificado }, { followed: usuarioSeguir }],
  }).then((follows) => {
    if (follows && follows.length >= 1) {
      return res.status(200).send({
        status: "success",
        message: "Ya sigues a este usuario",
      });
    }

    // Crear objeto con modelo follow
    let userToFollow = new Follow({
      user: usuarioIdentificado,
      followed: usuarioSeguir,
    });

    // Guardar objeto en bbdd

    userToFollow
      .save()
      .then((userStored) => {
        return res.status(200).send({
          status: "success",
          message: "save",
          usuarioIdentificado,
          usuarioSeguir,
          userStored,
        });
      })
      .catch((error) => {
        return res.status(500).send({
          status: "error",
          message: "Error al guardar follow",
          error: error.message,
        });
      });
  });
};

// Accion borrar un follow (dejar de seguir)
const unfollow = (req, res) => {
  // Recoger id usuario identificado
  const usuarioIdentificado = req.user.id;

  // Recoger el usuario a dejar de seguir
  const usuarioUnfollow = req.params.id;

  // Find de las coincidencias de follows
  Follow.findOneAndDelete({
    user: usuarioIdentificado,
    followed: usuarioUnfollow,
  })
    .then((followDeleted) => {
      if (!followDeleted || followDeleted.length < 1) {
        return res.status(400).send({
          status: "error",
          message: "no se ha encontrado el follow",
        });
      }

      return res.status(200).send({
        status: "success",
        message: "dejar de seguir",
        followDeleted,
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "No se ha podido eliminar follow",
      });
    });
};

// Accion listado de usuarios que cualquier usuario esta siguiendo
const following = (req, res) => {
  // Recoger id usuario identificado
  const usuarioIdentificado = req.params.id ? req.params.id : req.user.id;
  let page = parseInt(req.query.page) ? parseInt(req.query.page) : 1;
  let itemsPerPage = 2;

  // Recoger lista de usuarios a los que sigue
  Follow.find({
    user: usuarioIdentificado,
  })
    .populate("user followed", "-password -role -__v")
    .paginate(page, itemsPerPage)
    .then (async(listaFollows) => {
      if (!listaFollows || listaFollows.length < 1) {
        return res.status(400).send({
          status: "error",
          message: "no se han encontrado follows",
        });
      }

      let followUserIds = await followService.followUserIds(req.user.id);

      return res.status(200).send({
        status: "success",
        follows: listaFollows,
        user_following: followUserIds.following,
        user_follow_me: followUserIds.followers
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "no se ha podido hacer la busqueda",
        error,
      });
    });
};

// Accion listado de usuarios que me siguen
const followers = (req, res) => {
  const usuarioIdentificado = req.params.id ? req.params.id : req.user.id;
  let page = parseInt(req.query.page) ? parseInt(req.query.page) : 1;
  let itemsPerPage = 2;

  // Recoger lista de usuarios que siguen al usuario identificado
  Follow.find({
    followed: usuarioIdentificado,
  })
    .populate("user followed", "-password -role -__v")
    .paginate(page, itemsPerPage)
    .then((listaFollowed) => {
      if (!listaFollowed || listaFollowed.length < 1) {
        return res.status(400).send({
          status: "error",
          message: "no se han encontrado follows",
        });
      }
      return res.status(200).send({
        status: "success",
        follows: listaFollowed,
      });
    })
    .catch((error) => {
      return res.status(500).send({
        status: "error",
        message: "no se ha podido hacer la busqueda",
        error,
      });
    });
};

//Exportar acciones
module.exports = {
  pruebaFollow,
  save,
  unfollow,
  following,
  followers,
};
