const mongoose = require('mongoose')

const noteSchema = new mongoose.Schema({
    title:{
        type: String,
        required: [true, "title is required"],
        trim: true,
        minlength: [3, "minimum length of the title should be 3 charectors"],
        maxlength: [25, "maximum title length should be 15 charectors"],
        unique: true
    },
    body:{
        type:String,
        required:[true, 'body is mandatory'],
        minlength:[3,  " body length should be minimum 3"]
    },
    tag:{
        type:String,
        enum: ['personal', 'work', 'study'],
        default: 'personal'
    },
    isPinned:{
        type: Boolean,
        default: false
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required: true
    }
},{timestamps: true})

//summerization - easy access
noteSchema.methods.getSummary = function (){
    return `[${this.tag.toUpperCase()}] ${this.title}`
}

// filteration - static methods
noteSchema.statics.findByTag = function(tag){
    return this.find({tag})
}

//hook or middleware
noteSchema.pre('save', function(){
    this.tag = this.tag.toLowerCase()
})

//compound index is used to filter the notes created by user
noteSchema.index({user: 1, ispinned: -1, createdAt: -1})

const Note = mongoose.model('Note', noteSchema)

module.exports = Note