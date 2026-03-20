var express = require('express');
var router = express.Router();
let inventorySchema = require('../schemas/inventories');

// GET all inventories (join với product)
router.get('/', async function (req, res, next) {
    try {
        let data = await inventorySchema.find().populate({ path: 'product', select: 'title slug price images' });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET inventory by ID (join với product)
router.get('/:id', async function (req, res, next) {
    try {
        let data = await inventorySchema.findById(req.params.id).populate({ path: 'product', select: 'title slug price images' });
        if (!data) {
            return res.status(404).send({ message: 'Inventory not found' });
        }
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST /add_stock - Tăng stock theo quantity
router.post('/add_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: 'product và quantity (> 0) là bắt buộc' });
        }
        let inventory = await inventorySchema.findOne({ product });
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory không tìm thấy cho product này' });
        }
        inventory.stock += quantity;
        await inventory.save();
        await inventory.populate({ path: 'product', select: 'title slug price images' });
        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST /remove_stock - Giảm stock theo quantity
router.post('/remove_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: 'product và quantity (> 0) là bắt buộc' });
        }
        let inventory = await inventorySchema.findOne({ product });
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory không tìm thấy cho product này' });
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: 'Stock không đủ để xóa' });
        }
        inventory.stock -= quantity;
        await inventory.save();
        await inventory.populate({ path: 'product', select: 'title slug price images' });
        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST /reservation - Giảm stock và tăng reserved
router.post('/reservation', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: 'product và quantity (> 0) là bắt buộc' });
        }
        let inventory = await inventorySchema.findOne({ product });
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory không tìm thấy cho product này' });
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: 'Stock không đủ để reservation' });
        }
        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        await inventory.populate({ path: 'product', select: 'title slug price images' });
        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST /sold - Giảm reserved và tăng soldCount
router.post('/sold', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: 'product và quantity (> 0) là bắt buộc' });
        }
        let inventory = await inventorySchema.findOne({ product });
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory không tìm thấy cho product này' });
        }
        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: 'Reserved không đủ để xác nhận sold' });
        }
        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        await inventory.populate({ path: 'product', select: 'title slug price images' });
        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
