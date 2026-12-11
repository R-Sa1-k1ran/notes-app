require('dotenv').config()

const dns = require('dns')
dns.setServers(['1.1.1.1','8.8.8.8'])


const mongoose = require('mongoose')
const express = require('express')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const noteRoutes = require('./routes/noteRoutes')
const authRoutes = require('./routes/authRoutes')


const app = express()

//Render's proxy forwards every request to the server and attaches the visitor's real IP
// you(IP) - proxy - server with note(containing Ip) - proxy - you
app.set('trust proxy', 1)

//security headers - one-line hardening step which adds for every request
// hiding the "x-powered-By: Express" header so attackers don't learn our stack
app.use(helmet())

//parse json data and store the request into req.body
// rejects any body larger than 10kb with a "413 payload Too Large" error
// this is for JSON
app.use(express.json({limit:'10kb'}))
// parse the json from the req data coming from the application or forms - here the data isn't json
// this is for form data
app.use(express.urlencoded({extended:false, limit: '10kb'}))

//middlewate write myself to view - req's method and path and pass to next()
app.use((req,res,next)=>{
    console.log(`${req.method} ${req.url}`)
    next()
})

//ratelimit - stops person from multiple attempts to login/register - avoids bruteforce attacks(1000 attempts until password matches)
const authLimiter = rateLimit({
    windowMs: 15*60*1000,
    limit: 30,
    message: {message: 'Too many attempts, please try again later'}
})
// attaching the limiter to required routes
// "/api" is for differnetiating the two types of routes - frontend(page load) and backend(data transfer)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

// health check (used by render) - useful at the time of deployment
app.use('/api/health', (req,res)=> res.json({status:'ok'}))

//auth routes working
app.use('/api/auth', authRoutes)

//note routes working
app.use('/api/notes', noteRoutes)

//any url that didn't match above - creating the 404 handler -it shows the error in json format
//  - unless it will show in html format
app.use((req,res)=>{
    res.status(404).json({success:false, message: "url route not found"})
})

// global error handler - central place that catches any error app that didn't handle
app.use((err,req,res,next)=>{
    
    //take initial error as 500 as server error
    let status = err.statusCode || 500
    let message = err.message || 'server error'

    // if the error about the Json structur. like comma, quotations
    if(err.type === 'entity.parse.failed'){
        status = 400
        message = "Invalid Json format"
    }
    // if the error is about the validations like empty or inavalid
    else if(err.name === 'validationError'){
        status = 400
        message = Object.values(err.errors).map((e)=> e.message).join(', ')
    } // if the error is about mis match of data. like - for number field we give string.
    else if(err.name === 'CasteError'){
        status = 400
        message = `Invalid ${err.path}`
    }// if the error is about duplicate value. like - register with existing email
    else if(err.code === 11000){
        status = 409
        message = `${Object.keys(err.keyValue)[0]} already exists`
    }// if token is bad or expired 
    else if(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError'){
        status = 401
        message = 'Invalid or expired token'
    }
    // if the error from server
    if (status === 500){
        console.error(err.stack)
    res.status(500).json({message: "something went wrong on the server"})
    }
    
})

const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("database connected")
        app.listen(PORT, ()=> console.log(`server running on ${PORT}`))
    }).catch(err =>{
        console.error("database connection error:", err.message)
        process.exit(1)
    })