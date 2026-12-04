const express = require("express")
const router = express.Router()
const Note = require('../models/Note')


//post the document in the collection
router.post('/', async (req,res)=>{
    try{
        const {title,body,tag,isPinned} = req.body
        const note = await Note.create({title,body,tag,isPinned})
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
router.get('/', async (req,res)=>{
    try{
        const notes = await Note.find().sort({createdAt: -1}).lean()
        res.status(200).json({success:true, count: notes.length, data: notes})
    }catch (err){
        res.status(500).json({success: false, message: err.message})
    }
})

//get specific document using either using the Id or the list of documents under the tag
router.get('/:id', async (req,res)=>{
    try{
        const note = await Note.findById(req.params.id)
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
        const {title,body,tag,isPinned} = req.body
        const note = await Note.findByIdAndUpdate(req.params.id,
            {title,body,tag,isPinned},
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
        const note= await Note.findByIdAndDelete(req.params.id)
        if(!note){
            return res.status(404).json({success:false, message: "note not found"})
        }
        res.status(200).json({success:true, message: "note deleted"})
    }catch (err){
        return res.status(500).json({success:false, message: err.message})
    }
})
module.exports =router