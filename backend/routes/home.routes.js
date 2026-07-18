const express = require("express")

const router = express.Router();

const{luxuryitem}=require('../controllers/home.controller')
const {exclusiveitem } = require("../controllers/home.controller");
const { getGeneralItems } = require("../controllers/home.controller");
const { kalapuri  } = require("../controllers/home.controller");


router.get('/luxary',luxuryitem);

router.get('/exclusive',exclusiveitem);

router.get('/general',getGeneralItems);

router.get('/kalapuri',kalapuri );


module.exports = router