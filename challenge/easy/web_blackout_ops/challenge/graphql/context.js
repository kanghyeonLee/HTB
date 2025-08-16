function createContext({ req, res }) {
    return {
      req,
      res,
      user: req.session.user,
    };
  }
  
  module.exports = { createContext };
  