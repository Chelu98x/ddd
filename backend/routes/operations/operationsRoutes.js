const router=require('express').Router();
const isAuthenticated=require('../../middleware/isAuthenticated');
const checkRole=require('../../middleware/checkRole');
const c=require('../../controller/resourceController');

router.get('/rescue-teams',c.listRescueTeams);
router.post('/rescue-teams',isAuthenticated,checkRole('rescue-team','moderator','administrator','seller'),c.registerRescueTeam);

router.get('/missing-persons',c.listMissing);
router.post('/missing-persons',isAuthenticated,c.createMissing);
router.patch('/missing-persons/:id',isAuthenticated,checkRole('moderator','administrator','seller'),c.updateMissing);

router.get('/shelters',c.listShelters);
router.post('/shelters',isAuthenticated,checkRole('shelter-manager','moderator','administrator','seller'),c.upsertShelter);
router.patch('/shelters/:id',isAuthenticated,checkRole('shelter-manager','moderator','administrator','seller'),c.upsertShelter);

router.get('/hospitals',c.listHospitals);
router.post('/hospitals',isAuthenticated,checkRole('medical-staff','moderator','administrator','seller'),c.upsertHospital);
router.patch('/hospitals/:id',isAuthenticated,checkRole('medical-staff','moderator','administrator','seller'),c.upsertHospital);

router.get('/resources',c.listResources);
router.post('/resources',isAuthenticated,c.createResource);
router.patch('/resources/:id',isAuthenticated,checkRole('moderator','administrator','seller'),c.updateResource);

module.exports=router;
