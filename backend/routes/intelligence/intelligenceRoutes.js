const router=require('express').Router();
const isAuthenticated=require('../../middleware/isAuthenticated');
const earthquake=require('../../controller/earthquakeController');
const ai=require('../../controller/aiController');

router.get('/earthquakes',earthquake.listEarthquakes);
router.post('/earthquakes/sync',isAuthenticated,earthquake.syncUSGS);
router.post('/reports/analyze',isAuthenticated,ai.analyzeReport);
router.get('/reports/:id/similar',isAuthenticated,ai.findSimilar);

module.exports=router;
