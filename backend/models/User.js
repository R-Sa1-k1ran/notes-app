const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true, "Title is required"],
        trim: true,
        minlength:[2, "mimum length of title should be 2"]
    },email:{
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match:[/^\S+@\S+\.\S+$/, "please enter a valid email"]
    },password:{
        type: String,
        required: [true, "password is required"],
        minlength:[6, 'minimum length of the password should be of 6'],
        select: false
    }
},{timestamps:true}
)

//hash password before saving - runs on .save() only
userSchema.pre('save', async function () {
    // password not changed(touched)? skip hashing
    if(!this.isModified("password")) return
    //password new or changed(touched or assigned the string)? then hashing
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
})

//comapre password using the instant method
userSchema.methods.comparePassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password)
}

//model creation for the users
const User = mongoose.model('User', userSchema)

//exporting the model
module.exports = User