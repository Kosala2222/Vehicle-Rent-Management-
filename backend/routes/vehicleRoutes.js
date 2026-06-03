const express = require('express');
const router = express.Router();
const {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.route('/')
  .get(getVehicles)
  .post(protect, authorize('admin'), upload.array('images', 5), createVehicle);

router.route('/:id')
  .get(getVehicle)
  .put(protect, authorize('admin'), upload.array('images', 5), updateVehicle)
  .delete(protect, authorize('admin'), deleteVehicle);

module.exports = router;
