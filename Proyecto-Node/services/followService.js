const Follow = require("../models/follow");

const followUserIds = async (usuarioIdentificado) => {
  // Sacar informacion de seguimiento
  let following = await Follow.find({ user: usuarioIdentificado }).select({
    followed: 1,
    _id: 0,
  });
  let followers = await Follow.find({ followed: usuarioIdentificado }).select({
    user: 1,
    _id: 0,
  });

  // Procesar array de identificadores
  let followingClean = [];

  following.forEach((follow) => {
    followingClean.push(follow.followed);
  });
  let followersClean = [];

  followers.forEach((follow) => {
    followersClean.push(follow.user);
  });

  return {
    following: followingClean,
    followers: followersClean,
  };
};

const followThisUser = async (usuarioIdentificado, usuarioConsulta) => {
  let following = await Follow.findOne({ user: usuarioIdentificado, followed: usuarioConsulta })
  let follower = await Follow.find({ followed: usuarioIdentificado, user: usuarioConsulta })
  return {
    following,
    follower,
  }
};

module.exports = {
  followUserIds,
  followThisUser,
};
