const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.js");
const authController = require("../controllers/authController.js");
const user = require("../models/user.js");
const passport = require("passport");
const authMiddleware = require("../middlewares/authorize.js");
const wrapAsync = require("../utils/wrapAsync.js");


router.route("/")
.get(passport.authenticate("jwt", { session: false }),authMiddleware("admin"),wrapAsync(userController.index))
.post(wrapAsync(userController.postUser));

router.route("/:id")
.get(passport.authenticate("jwt", { session: false }),authMiddleware("admin","passenger"),wrapAsync(userController.showUser))
.delete(passport.authenticate("jwt", { session: false }),authMiddleware("admin"),wrapAsync(userController.deleteUser));

router.route("/:id")
.patch(passport.authenticate("jwt", { session: false }),authMiddleware("admin","passenger"),wrapAsync(userController.updateUser));

router.post("/login",authController.loginUser);

module.exports = router;