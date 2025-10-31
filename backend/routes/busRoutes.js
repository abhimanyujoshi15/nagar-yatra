const express = require("express");
const router = express.Router();
const Bus = require("../models/bus.js");
const busController = require("../controllers/bus.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const authMiddleware = require("../middlewares/authorize.js");

router.route("/")
.get(wrapAsync(busController.index))
.post(wrapAsync(busController.postBus));

router.route("/:busNumber")
.get( wrapAsync(busController.showBus))
.delete(wrapAsync(busController.deleteBus));

router.patch("/location/:busNumber",wrapAsync(busController.updateLocation));
router.patch("/:busNumber/status",wrapAsync(busController.updateStatus));

module.exports = router;
