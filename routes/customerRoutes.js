const express = require('express');
const r = express.Router();
const { getAllCustomers, getCustomer } = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
r.use(protect);
r.get('/',    getAllCustomers);
r.get('/:id', getCustomer);
module.exports = r;
