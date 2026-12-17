// experiment lab
// here we can see the structure of the redux and how data flows and how the changes gonna happen

import { createSlice, configureStore } from "@reduxjs/toolkit"

// create slice have 3 keys - name, initialstate, reducers
const todos = createSlice({
    name:"todos",
    initialState:{
        items:[
            {id:1, done:false},
            {id:2, done:false},
        ],
        other:{a:1}
    },
    reducers:{
        toggle(state, action){
            const t = state.items.find((i)=> i.id === action.payload)
            //check is the items gets changed or note
            t.done = !t.done // it flips the true/false = false/true
            // looks like mutation, but immer make it a safe copy
            // in redux the data is immutable - we can't change for that immer changes that with creating a dragt
            // checks that draft with existing note, if any changes render that specific part

        }
    }
});

//take the hole store and reducer-takes the slip from dispatch and handleld the request
const store = configureStore({reducer:{ todos: todos.reducer}})

//check before the state of store
const before = store.getState()

// dispatch(handed to the store) that - slip(writing the req by toggle(1)) this will go the reducer(work handles)
//here is the toggle is different not the reducer it's just action creator
store.dispatch(todos.actions.toggle(1))

//check the state after the toggle
const after = store.getState()

//checking how it will takes the changes
console.log("state object same:     ", before === after)
console.log("item 1 same?           ", before.todos.items[0] === after.todos.items[0])
console.log("item 2 same?           ", before.todos.items[1] === after.todos.items[1])
console.log("untouched branch same: ", before.todos.other === after.todos.other)
console.log("before item 1 done:    ", before.todos.items[0].done, "(old state unchanged")



