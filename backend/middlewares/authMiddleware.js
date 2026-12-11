// gatekeeper

const jwt = require('jsonwebtoken')
const User = require('../models/User')

// creating express middleware - checking the token from the user then allows to routes
const protect = async (req,res,next)=> {
    // array destructuring - dividing the token into two parts(bearer and token)
    const [scheme, token] = (req.headers.authorization || "").split(" ")
    // if no bearer and token as well for the user
    if(scheme !== "Bearer" || !token){
        return res.status(401).json({message: "Not authorized, no token"})
    }
    
    // verifying the token whether exist or not
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    //attach the user to the request 
    const user = await User.findById(decoded.id)

    //if there is no user return 401
    if(!user){
        return res.status(401).json({ message:'user no longer exits'})
    }
    //if user exist and authenticated move to route
    req.user = user
    next()
}

module.exports = {protect}