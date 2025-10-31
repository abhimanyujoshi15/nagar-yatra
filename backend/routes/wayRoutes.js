const express = require("express");
const router = express.Router();
const way = require("../models/way.js");
const wrapAsync = require("../utils/wrapAsync.js");
const wayController = require("../controllers/way.js");
const passport = require("passport");
const authMiddleware = require("../middlewares/authorize.js");

router.route("/")
.get(passport.authenticate("jwt", { session: false }),wrapAsync(wayController.index))
.post(passport.authenticate("jwt", { session: false }),authMiddleware("admin"),wrapAsync(wayController.postWay));

router.route("/:id")
.get(passport.authenticate("jwt", { session: false }),wrapAsync(wayController.showWay))
.delete(passport.authenticate("jwt", { session: false }),authMiddleware("admin"),wrapAsync(wayController.deleteWay))
.patch(passport.authenticate("jwt", { session: false }),authMiddleware("admin"),wrapAsync(wayController.updateWay));

module.exports = router;
