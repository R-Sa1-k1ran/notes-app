const mongoose = require('mongoose')

const NoteSchema = new mongoose.Schema({
    title:{
        type: String,
        required: [true, "title is required"],
        trim: true,
        minlength: [3, "minimum length of the title should be 3 charectors"],
        maxlength: [15, "maximum title length should be 15 charectors"],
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
    ispinned:{
        type: Boolean,
        default: false
    },
},{timestamps: true})

//summerization - easy access
NoteSchema.methods.getSummary = function (){
    return `[${this.tag.toUpperCase()}] ${this.title}`
}

// filteration - static methods
NoteSchema.statics.findByTag = function(tag){
    return this.find({tag})
}

//hook or middleware
NoteSchema.pre('save', function(){
    this.tag = this.tag.toLowerCase()
})

const Note = mongoose.model('Note', NoteSchema)

module.exports = Note