// Holds the filter data(search text, selected tag) and the reducers that change it

// it stores the search text and the selected tag that user filtering
// it don't holds the notes and makes no api calls - just - what user currently filtering for

import { createSlice } from "@reduxjs/toolkit";
import { sessionCleared } from "./actions";

// takin the intialState is the best option, cause if any changes - it will be possible or simplifies
const initialState = {search:"", tag:"all"}

const filtersSlice = createSlice({
    name: "filters", // name becomes the prefix for action types, like filters/setSearch
    initialState,
    reducers:{
        setSearch(state, action){
            state.search = action.payload
        },

        setTag(state, action){
            state.tag = action.payload
        }
    },
    extraReducers: (builder)=>{
        builder.addCase(sessionCleared, ()=>initialState)
    }
})

// createSlice automatically generates action creators from the reducer keys
export const { setSearch, setTag} = filtersSlice.actions

//export the filtersSlice reducer
export default filtersSlice.reducer