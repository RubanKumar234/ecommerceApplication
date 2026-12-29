const User = require('../models/User')
const bcrypt = require('bcrypt')

const signupController = {
    registerNewUser: async (req, res) => {
        try{
            const { name, email, password } = req.body
            if (password.length < 9) {
                return res.status(400).json({ message: 'Password must be more than 8 characters' })
            }
            const existingUser = await User.findOne({ email })

            if(existingUser){
                return res.status(409).json({message:'User already exist'})
            }

            const hashedPassword = await bcrypt.hash(password, 12)
            const newUser = new User({
                name,
                email,
                password: hashedPassword,
            })
            await newUser.save();

            res.status(200).json({'message':'User Registered Successfully'})
        }
        catch(err){
            res.status(503).json({'message':'Error on registration'})
        }

    }
}

module.exports = signupController
