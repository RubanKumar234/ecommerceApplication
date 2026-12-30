const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    isAdmin: { type: Boolean, default: false },
    demoExpiresAt: { type: Date },
    deliveryAddress: {
        name: String, phone: String, line1: String, line2: String,
        city: String, state: String, postalCode: String,
    },
    name:String,
    email:String,
    username:{
        type:String,
    },
    password:{
        type:String
    },
    status:{
        type:String,
        default:'Active'
    }

    
})

module.exports = mongoose.model('User',userSchema,'users')
