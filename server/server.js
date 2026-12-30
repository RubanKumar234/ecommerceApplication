require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true })
const mongoose = require('mongoose');
const app = require('./app')
const { MONGODB_URI, PORT, HOST } = require("./utils/config");


mongoose
        .connect(MONGODB_URI)
        .then(() => {
            console.log('connected to database')

            app.listen(PORT, HOST, ()=>{
                console.log('Server running at http://'+HOST+':'+PORT)
            })
        })
        .catch(() => {
            console.log('Interupt to connect')
        })


