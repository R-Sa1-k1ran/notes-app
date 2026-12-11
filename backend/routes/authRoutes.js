// Register + login

const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const {protect} = require('../middlewares/authMiddleware')

// token generation
const generateToken = (id) =>
     jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN})
9
// Never send the whole document back
// user.create()-it contains password hash, so - deliberately picking id,name,email instead of sending hole thing
const publicUser = (u) => ({id:u._id, name:u.name, email:u.email})

// Post/auth/register - which is register the user
// for epress5 no need for try and catch block - error handles automatically
router.post('/register', async (req,res)=>{
        const {name,email,password} = req.body ?? {}
        // create user
        const user = await User.create({name,email,password})
        // genetate token with id of above user
        const token = generateToken(user._id)
        // view output as the token and user details
        res.status(201).json({token, user: publicUser(user)})
})

// now creating post/auth/login
router.post('/login', async (req,res)=>{
        const {email, password} = req.body ?? {}
        // check whether email and password exit or not
        if(typeof email !== "string" || typeof password !== "string" || !email || !password){
            return res.status(400).json({message: "Email and password required"})
        }
        // find the user with the given email and password
        const user = await User.findOne({email: email.toLowerCase().trim()}).select('+password')
        //check the user and password if the user exit or not
        if (!user || !(await user.comparePassword(password))){
            return res.status(401).json({message: "Invalid crendentiaals"})
        }

        // if email and password successfully matches with existing user
        const token = generateToken(user._id)
        // response
        res.status(200).json({ token, user: publicUser(user)})

})

// Get/auth/me -protected route example
router.get('/me',protect, async (req,res)=>{
    res.status(200).json({user: publicUser(req.user)})
})


module.exports = router