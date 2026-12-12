const router = require('express').Router();
const foodController = require('../controllers/foodController');

router.get('/', foodController.getAllFoodItems);
router.get('/categories', foodController.getCategories);
router.get('/:id', foodController.getFoodItemById);

module.exports = router;