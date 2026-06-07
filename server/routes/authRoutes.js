const express = require("express");
const auth = require("../middleware/authMiddleware");

const {
  register,
  login,
  updateProfile,
  changePassword,
  ssoLogin
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/sso", ssoLogin);
router.put("/profile", auth, updateProfile);
router.put("/password", auth, changePassword);

module.exports = router;