// created this file to address the orphan notes(Migration) either with existing email or id OR deleting the orphan notes
// connects DB -> does the job -> disconnects with Db. without running the express server

//since index.js file not runs with this, so add to dns
const dns = require('dns')
dns.setServers(['1.1.1.1','8.8.8.8'])

require("dotenv").config();
const mongoose = require('mongoose');
const Note = require('../models/Note');
const User = require('../models/User');

(async ()=>{
    // it works on the terminal as words( node scripts/claimNotes.js you@email.com delete) => process.argv
    // take the email and mode from the list of words in the terminal
    // slice(2) -> remove first two words, so 3rd- email and 4th- mode.
    const [email, mode] = process.argv.slice(2)
    await mongoose.connect(process.env.MONGO_URI)
    try{
        // check where the user field doesn't exit
        const filter = {user:{$exists: false}}
        //check how many like that before changing
        console.log("orphan notes:", await Note.countDocuments(filter))
        // if there a mode is delete in list, remove all the documents
        if(mode === 'delete'){
            // delete mode
            const r = await Note.deleteMany(filter)
            console.log("deleted:", r.deletedCount)
        }else{
            //claim mode, search with given email in list
            // (email || "") => prevents the crash if forgot to pass an email
            const user = await User.findOne({email:(email || "").toLowerCase()})
            //if no user found with the above email in users
            if(!user)return console.log("no user found with given mail")
            // if there is user
            const r = await Note.updateMany(filter, {$set:{user: user._id}})
            console.log("assigned:", r.modifiedCount)
        }
    }finally{
        await mongoose.disconnect()
    }
// don't forget to call () at the async function, otherwise it won't run the function
})()