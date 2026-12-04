// gatekeeper

const jwt = require('jsonwebtoken')
const User = require('../models/User')

// creating express middleware - checking the token from the user then allows to routes
const protect = async (req,res,next)=> {
    let token
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token = req.headers.authorization.split(' ')[1]
    }
    if(!token){
        return res.status(404).json({success: false, message:"not authorized - no token"})
    }
    try{
        // verifying the token whether exist or not
        const decoded = await jwt.verify(token, process.env.JWT_SECRET)
        //attach the user to the request with -(extrude) password
        req.user = await User.findById(decoded.userId).select('-password')

        //if there is no user return 401
        if(!req.user){
            return res.status(401).json({success: false, message:'user no longer exit'})
        }

        //if user exist and authenticated move to route
        next()
    }catch (err){
        return res.status(401).json({success: false, message:" notauthorized -invalid token"})
    }
}

module.exports = {protect}