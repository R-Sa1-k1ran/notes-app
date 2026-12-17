// it manages everything about the notes(CRUD) and reducers
// after each server call succeeds, the store is updated directly from the server's response - UI stays sync without refetching

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, {errorMessage} from "../api"
import { sessionCleared } from "./actions";

// async operations - thunks
// fetch notes
//createAsyncThunk have three aruments - prefix, async function(CRUD), condition(it runs first - if it returns false, thunk cancelled entirely)
export const fetchNotes = createAsyncThunk("notes/fetchAll",
// from this prefix("notes/fetchAll") - redux toolkit generates three action types from it: notes/fetchAll/pending, /fulfilled, /rejected
// rejectWithAction - without it error would be serialized action.error, withit - our own readable string
    async (_,{ rejectWithValue}) => {
        // _ is the urgument pass when dipatching, and the second one is thunk api
        try{
            const res = await api.get("/notes")
            return res.data.data
        }catch(err){
            return rejectWithValue(errorMessage(err, "Couldn't load notes"))
        }
    },
    {
        // Strictmode - stops fetchnotes from running again while it's already loading
        condition: (_, { getState}) => getState().notes.status !== "loading"
    }
)

//addNote
export const addNote = createAsyncThunk("notes/add", 
    async(form, {rejectWithValue})=>{
        try{
            const res = await api.post("/notes", form)
            return res.data.data
        }catch (err){
            return rejectWithValue(errorMessage(err, "Couldn't create the note"))
        }
    });

//editNote
export const editNote = createAsyncThunk("notes/edit", 
    async({id, changes}, {rejectWithValue}) =>{
        try{
            const res = await api.patch(`/notes/${id}`, changes)
            return res.data.data
        }catch (err){
            return rejectWithValue(errorMessage(err, "Couln't edit note"))
        }
    }
);

//removeNote
export const removeNote = createAsyncThunk("notes/remove",
    async ( id, {rejectWithValue}) =>{
        try{
            const res = await api.delete(`/notes/${id}`)
            return id
        }catch (err){
            return rejectWithValue(errorMessage(err,"couldn't delete note"))
        }
    }
);

// take the initialState before the creating the slice
const initialState = {items:[], status:"idle", error:null}

// now create the notes slice( slice have 3 keys - name, initialState, reducers)
const notesSlice = createSlice({
    name: "notes", // name becomes the prefix for the action types
    initialState, // items-list, status:idle-loading-succeeded-failed, eroor: any error message or null
    reducers:{}, // empty because state caused by async thuck or shared action, which are handled in extraReducers
    extraReducers: (builder)=>{ // extraReducers handles actions defined outside the slide, builder API chains
        builder
        // fetch cases
            // take the state and change those list items as status-loading, error-null
            .addCase(fetchNotes.pending, (state) =>{
                state.status = "loading"
                state.error = null
            })
            .addCase(fetchNotes.fulfilled, (state, action) =>{
                state.status = "succeeded"
                state.items = action.payload // replace what the server returns
            })
            // action.payload is custom message from the rejectWithValue
            .addCase(fetchNotes.rejected, (state, action) =>{
                state.status = "failed"
                state.error = action.payload ?? action.error.message
            })

        // add, edit and remove cases
            //addNote - immer(built into redux toolkit)turns it into an immutable update behind the scenes
            .addCase(addNote.fulfilled, (state, action)=>{
                state.status = "succeeded"
                state.items.push(action.payload)
            })
            //editNote
            .addCase(editNote.fulfilled, (state, action)=>{
                const i = state.items.findIndex((n)=> n._id === action.payload._id);
                if (i !== -1) state.items[i] = action.payload
            })
            //remove note
            .addCase(removeNote.fulfilled, (state, action)=>{
                state.items = state.items.filter((n)=> n._id !== action.payload)
            })

            //reset case - clear the session and back to initialState
            .addCase(sessionCleared, ()=> initialState)
    },// reduce closing
}) // slice closing

export default notesSlice.reducer