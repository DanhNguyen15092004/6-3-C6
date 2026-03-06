let mongoose = require('mongoose');

let userSchema = mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        fullName: {
            type: String,
            default: ""
        },
        avatarUrl: {
            type: String,
            default: "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y"
        },
        status: {
            type: Boolean,
            default: false
        },
        role: {
            type: mongoose.Types.ObjectId,
            ref: 'role'
        },
        loginCount: {
            type: Number,
            default: 0,
            min: 0
        },
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('user', userSchema);
