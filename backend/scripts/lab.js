// personal experiments to experiment the backend using the data
// no need server to run

const dns = require('dns')
dns.setServers(['1.1.1.1','8.8.8.8'])

require("dotenv").config()
const mongoose = require('mongoose')
const Note = require('../models/Note')
const User = require('../models/User')

// modes is an object holding 5 functions(buttons)
const modes = {
    //supose if the mode is given is seed(make a fake data)
    // node scripts/lab.js seed(mode)
    // creating multiple fake note with owner id which is also fake(which differentiate the original notes )
    async seed(){
        const docs = Array.from({length:5000},(_,i) =>({
            // i is the count number which is also adds to the title
            title: `seed-${i}`,
            body:"xyz",
            // choosing different tag each time, remainders of 3 are 0,1,2 at 0-work, 1-personal, 2-study
            tag:["work", "personal", "study"][i%3],
            // user - random owner, invisible real owners
            user: new mongoose.Types.ObjectId()
        }))
        await Note.insertMany(docs)
        console.log("sedded 5000 notes")
    },
    // delete the fake data which was created by the seed
    // we have to delete the notes where title starts with seed(easy classification)
    async clean(){
        const r = await Note.deleteMany({title:/^seed-/});
        console.log("deleted:", r.deletedCount)
    },
    // make the database indexes match your schema
    //in schema we given the schema.index({user:1, ispinned:-1, createdAt:-1})
    // mongodb itself have the indexing, so syncIndexes() matching the both places
    async sync(){
        console.log("dropped/created:", await Note.syncIndexes())
    },
    // explain shows whether db used the IXSCAN or COLLSCAN to find the documents in the list (smart or lazy)
    // node scripts/lab.js explain
    async explain(){
        const u = await User.findOne()
        //searvhing with user key in the notes list and add sorting techniques like pinned first and recent created first
        // .explain("executionStatus") -> run the query and tell me the real numbers(how many documnents were read)
        const out = await Note.find({user: u._id}).sort({ispinned:-1, createdAt: -1}).explain("executionStats")
        //out returns the list or object, here "if it's a list, take the first item, otherwise use it as is"
        const plan = Array.isArray(out) ? out[0]: out
        // plan.queryPlanner - method, db considered way to run query - winningPlan
        // Json.strigify - turns the data to readable and add two spaces indentation(gap)
        console.log(JSON.stringify(plan.queryPlanner.winningPlan, null, 2))
        //totalDocsExamined - how many docs db had to look
        console.log("docs examined:", plan.executionStats.totalDocsExamined,
            "returned:", plan.executionStats.nReturned
        )
    },
    // helps to get the user details with his id
    async populate(){
        //check the notes list with containing the user(existence), if so take 2 notes only in js object form
        const plain = await Note.find({user:{$exists: true}}).limit(2).lean()
        // show on terminal how we take the notes containing user
        console.log("without populate:",plain)

        // now repeat the same thing using the populate()
        // here populate takes the user(id) replace with name email(bringing the details)
        const filled = await Note.find({user:{$exists: true}}).limit(2).populate("user", "name email").lean()
        // now watch how populate repaces the user(id) to -> id name email
        console.log("with populate:", JSON.stringify(filled, null, 2))
    }
    
};
(async ()=>{
    // take the third word. example - node scripts/lab.js seed, here seed is the mode
    const mode = process.argv[2]
    if(!modes[mode]){
        console.log("usage: node scripts/lab.js seed|clean|sync|explain|populate")
        process.exit(1)
    }
    await mongoose.connect(process.env.MONGO_URI)
    try{
        // runs the choosen function - which is defined above
        await modes[mode]()
    }finally {
        // always disconnect on completion of a function
        await mongoose.disconnect()
    }
        
    })()