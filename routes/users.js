var express = require('express');
var router = express.Router();
let userSchema = require('../schemas/users');

// GET /api/v1/users - Lấy tất cả users (chưa bị xóa mềm)
router.get('/', async function (req, res, next) {
    try {
        let data = await userSchema.find({ isDeleted: false }).populate({ path: 'role', select: 'name description' });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET /api/v1/users/:id - Lấy user theo ID
router.get('/:id', async function (req, res, next) {
    try {
        let result = await userSchema.findOne({ _id: req.params.id, isDeleted: false }).populate({ path: 'role', select: 'name description' });
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "ID NOT FOUND" });
        }
    } catch (error) {
        res.status(404).send({ message: "ID NOT FOUND" });
    }
});

// POST /api/v1/users - Tạo user mới
router.post('/', async function (req, res, next) {
    try {
        let newUser = new userSchema({
            username: req.body.username,
            password: req.body.password,
            email: req.body.email,
            fullName: req.body.fullName,
            avatarUrl: req.body.avatarUrl,
            status: req.body.status,
            role: req.body.roleId,
            loginCount: req.body.loginCount
        });
        await newUser.save();
        res.status(201).send(newUser);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// PUT /api/v1/users/:id - Cập nhật user
router.put('/:id', async function (req, res, next) {
    try {
        let result = await userSchema.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "ID NOT FOUND" });
        }
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// DELETE /api/v1/users/:id - Xóa mềm user
router.delete('/:id', async function (req, res, next) {
    try {
        let result = await userSchema.findByIdAndUpdate(
            req.params.id,
            { isDeleted: true },
            { new: true }
        );
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "ID NOT FOUND" });
        }
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// POST /api/v1/users/enable - Kích hoạt tài khoản (status = true)
router.post('/enable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).send({ message: "email và username là bắt buộc" });
        }
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Không tìm thấy user với email và username đã cung cấp" });
        }
        user.status = true;
        await user.save();
        res.status(200).send({ message: "Tài khoản đã được kích hoạt", user });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST /api/v1/users/disable - Vô hiệu hóa tài khoản (status = false)
router.post('/disable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).send({ message: "email và username là bắt buộc" });
        }
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Không tìm thấy user với email và username đã cung cấp" });
        }
        user.status = false;
        await user.save();
        res.status(200).send({ message: "Tài khoản đã bị vô hiệu hóa", user });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
