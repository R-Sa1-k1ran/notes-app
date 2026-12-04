// Register + login

const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const {protect} = require('../middlewares/authMiddleware')


// token generation
const generateToken = (userId) =>{
    return jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN})
}

// Post/auth/register - which is register the user
router.post('/register', async (req,res)=>{
    try{
        const {name,email,password} = req.body
        // check whether the email already exist or not
        const existed = await User.findOne({email})
        if(existed){
            return res.status(400).json({success:false, message:"Email already exits"})
        }
        // if no email exits - create the user by user.create()
        const user = await User.create({name,email,password})
        // pre save hook atomatically hashesh the password
        // generate the token using the user._id which replaces the arugument in the generateToken
        const token = generateToken(user._id)
        // view output as the token and user details
        res.status(201).json({success:true, token, user:{id:user._id,name:user.name,email:user.email}})

    }catch (err){
        if(err.name === 'ValidationError'){
            const messages = Object.values(err.errors).map(e=>e.message)
            return res.status(400).json({success: false, message: messages})
        }
        res.status(500).json({success: false, message: err.message})
    }
})

// now creating post/auth/login
router.post('/login', async (req,res)=>{
    try{
        const {email, password} = req.body
        // check whether email and password exit or not
        if(!email || !password){
            return res.status(400).json({success:false, message: "Enter email and password"})
        }
        // find the user with the given email and password
        const user = await User.findOne({email}).select('+password')
        // if no user found with email and password
        if(!user){
            return res.status(401).json({success: false, message:"Invalid Crendentials"})
        }
        //if there is user with email and password
        //compare password with the Instance method
        const matched = await user.comparePassword(password)
        if (!matched){
            return res.status(401).json({success:false, message: "Invalid crendentiaals"})
        }

        // if email and password successfully matches with existing user
        const token = generateToken(user._id)
        // response
        res.status(200).json({success:true, token, user:{id:user._id, name: user.name, email:user.email}})

    }catch (err){
        res.status(500).json({success:false, message: err.message})
    }
})


// Get/auth/me -protected route example
router.get('/me',protect, async (req,res)=>{
    res.status(200).json({success:true, user: req.user})
})


module.exports = router