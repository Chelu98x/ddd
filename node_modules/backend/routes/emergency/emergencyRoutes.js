const router = require('express').Router();
const isAuthenticated = require('../../middleware/isAuthenticated');
const checkRole = require('../../middleware/checkRole');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { createReport, listReports, getReport, updateReportStatus, createSOS, listSOS, trackSOS, updateSOSStatus } = require('../../controller/emergencyController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only images and videos are allowed'));
  }
});

router.get('/reports', listReports);
router.get('/reports/:id', getReport);
router.post('/reports', isAuthenticated, upload.array('media', 5), async (req, res, next) => {
  try {
    const media = [];
    if (req.files?.length) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        return res.status(503).json({ message: 'Cloudinary is not configured. Configure media credentials before uploading.' });
      }
      cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
      for (const file of req.files) {
        const uploaded = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ resource_type: file.mimetype.startsWith('video/') ? 'video' : 'image', folder: 'floodconnect/reports' }, (error, result) => error ? reject(error) : resolve(result));
          stream.end(file.buffer);
        });
        media.push({ url: uploaded.secure_url, publicId: uploaded.public_id, resourceType: uploaded.resource_type });
      }
    }
    req.body.media = media;
    next();
  } catch (error) { next(error); }
}, createReport);
router.patch('/reports/:id/status', isAuthenticated, checkRole('moderator','administrator','seller'), updateReportStatus);

router.get('/sos', isAuthenticated, checkRole('rescue-team','medical-staff','moderator','administrator','seller'), listSOS);
router.post('/sos', isAuthenticated, createSOS);
router.get('/sos/:id', trackSOS);
router.patch('/sos/:id/status', isAuthenticated, checkRole('rescue-team','medical-staff','moderator','administrator','seller'), updateSOSStatus);

module.exports = router;
