require('dotenv').config()

const dns = require('dns')
dns.setServers(['1.1.1.1','8.8.8.8'])


const mongoose = require('mongoose')
const express = require('express')
const noteRoutes = require('./routes/noteRoutes')
const authRoutes = require('./routes/authRoutes')
const {protect} = require('./middlewares/authMiddleware')

const app = express()

//parse json data and store the req into req.body
app.use(express.json())
// parse the json from the req data coming from the application or forms - here the data isn't json
app.use(express.urlencoded({extended:false}))

//middlewate write myself to view - req's method and path and pass to next()
app.use((req,res,next)=>{
    console.log(`${req.method} ${req.url}`)
    next()
})

//auth routes working
app.use('/auth', authRoutes)

//note routes working
app.use('/notes',protect, noteRoutes)

//any url that didn't match above - creating the 404 handler -it shows the error in json format
//  - unless it will show in html format
app.use((req,res)=>{
    res.status(404).json({success:false, message: "url route not found"})
})

// global error handler - central place that catches any error app that didn't handle
app.use((err,req,res,next)=>{
    if(err.type === 'entity.parse.failed'){
        return res.status(400).json({success:false, message:"Invalid Json format"})
    }
    console.error(err.stack)
    res.status(500).json({success:false, message: "something went wrong"})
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