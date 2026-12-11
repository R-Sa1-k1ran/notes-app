const express = require("express")
const router = express.Router()
const Note = require('../models/Note')
const {protect} = require("../middlewares/authMiddleware")

// every route here requires the login
router.use(protect)

//whitelist the fields, input(fields) but store the selective fields
const pickFields = (body)=>{
    const selectiveBody = {}
    for( const key of ["title", "body", "tag","isPinned"]){
        if(body[key] !== undefined) selectiveBody[key] = body[key]
    }
    return selectiveBody
}
//post the document in the collection
router.post('/', async (req,res)=>{
    try{
        const note = await Note.create({...pickFields(req.body), user: req.user._id})
        res.status(201).json({success:true, message:"note created", data:note})
    }catch (err){
        if(err.name === 'ValidationError'){
            const messages= Object.values(err.errors).map(e=>e.message)
            return res.status(400).json({success:false, message: messages})
        }
        res.status(500).json({success: false, message:err.message})
    }
})

// get all notes means viewing the existing documents in the collection
// get query below filters by req.user._id - Note.find({user: req.user._id})
router.get('/', async (req,res)=>{
    try{
        const notes = await Note.find({user: req.user._id}).sort({ isPinned: -1, createdAt: -1}).lean()
        res.status(200).json({count: notes.length, data: notes})
    }catch (err){
        res.status(500).json({success: false, message: err.message})
    }
})

//get specific document using either using the Id or the list of documents under the tag
router.get('/:id', async (req,res)=>{
    try{
        const note = await Note.findOne({_id: req.params.id, user:req.user._id}).lean()
        if(!note){
            return res.status(404).json({success:false, message: "note not found"})
        }
        res.status(200).json({success:true, data: note})
    }catch(err){
        res.status(500).json({success:false, message: err.message})
    }
})

//update route to update the specific document with the help of the key
router.patch('/:id', async (req,res)=>{
    try{
        const note = await Note.findOneAndUpdate({ _id: req.params.id,
            user: req.user._id}, pickFields(req.body),
            {returnDocument:"after", runValidators: true} )
        if(!note){
            return res.status(404).json({success:false, message:"note not found"})
        }
        res.status(200).json({success:true, data: note})
    }catch (err){
        if(err.name === "ValidationError"){
            const messages = Object.values(err.errors).map(e=>e.message)
            return res.status(400).json({success:false, message: messages})
        }
        res.status(500).json({success:false,message:err.message})
    }
})

//deleting the specific document through it's id
router.delete('/:id', async (req,res)=>{
    try{
        const note= await Note.findOneAndDelete({_id: req.params.id, user:req.user._id})
        if(!note){
            return res.status(404).json({success:false, message: "note not found"})
        }
        res.status(200).json({success:true, message: "note deleted"})
    }catch (err){
        return res.status(500).json({success:false, message: err.message})
    }
})
module.exports =router
