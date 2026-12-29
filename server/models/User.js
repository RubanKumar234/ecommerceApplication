const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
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
