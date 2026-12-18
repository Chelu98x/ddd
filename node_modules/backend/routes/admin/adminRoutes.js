const router=require('express').Router();
const isAuthenticated=require('../../middleware/isAuthenticated');
const checkRole=require('../../middleware/checkRole');
const admin=require('../../controller/adminController');

router.use(isAuthenticated,checkRole('moderator','administrator','seller'));
router.get('/dashboard',admin.dashboard);
router.get('/users',admin.users);
router.patch('/users/:id/role',checkRole('administrator','seller'),admin.updateUserRole);

module.exports=router;
