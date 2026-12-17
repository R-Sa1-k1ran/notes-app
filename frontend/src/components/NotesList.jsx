import { useState, useEffect, useCallback } from "react";
import NoteForm from '../components/NoteForm'
import NoteItem from '../components/NoteItem'
// context imports
import { useToast } from "../context/ToastContext";
// redux imports
import { useDispatch, useSelector } from "react-redux";
import { addNote, editNote, fetchNotes, removeNote } from "../store/notesSlice";
import { setSearch, setTag } from "../store/filtersSlice";
import { selectAllNotes, selectNotesError, selectNotesStatus,
    selectSearch, selectTag, selectVisibleNotes
 } from "../store/selectors";

 // unwrap() throws the rejectWithValue payload, which is a string here
 const msg = (e, fallback) => (typeof e === "string" ? e : e?.message || fallback)


export default function NotesList (){
    console.log("NotesList render") // just a checking
    // take the diapatch with a variable
    const dispatch = useDispatch()
    // takes the toast hook as a variable
    const toast = useToast()
    // take six values from the store
    const allNotes = useSelector(selectAllNotes);
    const visibleNotes = useSelector(selectVisibleNotes);
    const search = useSelector(selectSearch)
    const status = useSelector(selectNotesStatus);
    const error = useSelector(selectNotesError);
    const tag = useSelector(selectTag);

    // editing the note or null means creating a new note
    const [editing, setEditing] = useState(null)

    // when component first appears, fetch the notes
    useEffect(()=>{
        dispatch(fetchNotes())
    }, [dispatch])

// Handlers
    // CREATE NOTE
    // here form is the data that user enters in the noteCreationForm
    const createNote = async (form)=>{
        try{
            await dispatch(addNote(form)).unwrap() // it starts the api.Post
            toast.success("Note created");
            return true
        }catch (e){
            toast.error(msg(e,"couldn't create note"))
            return false
        }
    }

    // UPDATE NOTE
    const updateNote = async(form)=>{
        try{
            await dispatch(editNote({id:editing._id, changes: form})).unwrap()
            toast.success("Note updated")
            setEditing(null)
            return true
        }catch (e){
            toast.error(msg(e,"couldn't update the note"))
            return false
        }
    }

    // DELETE NOTE
    const handleDelete = useCallback(
        async (id) =>{
            try{
                await dispatch(removeNote(id)).unwrap()
                toast.success("Note deleted")
            }catch (e){
                toast.error(msg(e, "Couldn't delete note"))
            }
        }, [dispatch, toast]
    )

    // togglepin
    const handleTogglePin = useCallback(
        async (note) =>{
            try{
                await dispatch(editNote({id:note._id, changes:{isPinned: !note.isPinned}})).unwrap()
            }catch (e){
                toast.error(msg(e,"couldn't update pin"))
            }
        },[dispatch, toast]
    )

    const handleEdit = useCallback((note)=> setEditing(note),[])

    //UI
    return (
        <div>
            <h3>{editing? "Edit note": "New note"}</h3>
            {/* key -> id, if editing null = key=>new  and  if editing(note) = key=>note._id
            initial -> if editing(null)- form starts empty or editing(note)- note shows on form
            onSubmit-> if editing(null)- createNote if there is note - updateNote
            onCancel-> setEditing(null) remove editing mode */}
            <NoteForm 
            key={editing?._id ?? "new"}
            initial={editing}
            onSubmit = {editing? updateNote : createNote}
            onCancel = {()=> setEditing(null)}
            />
            <div style={{display:'flex', gap:8, marginBottom:12}}>
                <input placeholder="search" value={search} onChange={(e)=> dispatch(setSearch(e.target.value))} />
                <select value={tag} onChange={(e)=> dispatch(setTag(e.target.value))}>
                    <option value="all">all</option>
                    <option value="work">work</option>
                    <option value="personal">personal</option>
                    <option value="study">study</option>
                </select>
            </div>

            {status === "loading" && allNotes.length === 0 && <p>Loading...</p>}

            {status === "failed" && (<p style={{color:"crimson"}}>{error}<button onClick={()=> dispatch(fetchNotes())}>Retry</button></p>)}
            
            <ul style={{padding:0}}>
                {/* showing the cards that are matched with search and chosen tag*/}
                {visibleNotes.map((note)=>(
                    <NoteItem key={note._id} note={note} onEdit={handleEdit} onDelete={handleDelete} onTogglePin={handleTogglePin}/>
                ))}
            </ul>
            {status === "succeeded" && visibleNotes.length === 0 && <p>No notes found.</p>}
        </div>
    )
}