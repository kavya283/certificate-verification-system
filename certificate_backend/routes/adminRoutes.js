const router = require("express").Router();
const auth = require("../middleware/auth");
const admin = require("../middleware/adminOnly");

/* Admin protected test route */
router.get("/admin-data", auth, admin, (req, res) => {
  res.json({ msg: "Secret admin data" });
});

module.exports = router;
