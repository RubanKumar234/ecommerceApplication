const fs = require('fs')

const logger = async (request, response, next) => {
   /*  console.log('Request recived at:', new Date().toISOString())
    console.log('URL:', request.url)
    console.log('Method:', request.method)
    console.log('Body:', request.body)
    console.log('Params:', request.params)
    console.log('Query:', request.query)
    console.log('Cookies:', request.cookies)
    console.log('Headers:', request.headers) */


    const logData = `Request received at: ${new Date().toISOString()}\nMethod:${request.method}\nURL:${request.url}
    \n----------------------------------\n`

    const currDate = new Date().toISOString().split('T')[0]

    fs.appendFile('./logs/request_logs_'+currDate+'.log', logData, (err) => {
        if(err){
            console.error('Error writing log to file:', err)
        }
    })

    next();
}

module.exports = logger;
