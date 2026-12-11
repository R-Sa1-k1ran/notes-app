import { useState, useMemo, useCallback } from "react";
import api from '../api'
import useFetch from "../hooks/useFetch";
import NoteForm from '../components/NoteForm'
import NoteItem from '../components/NoteItem'

export default function NotesList (){
    // take the object using the useFetch(address) 
    // the object destructuring(object to data formation) into key and value pairs
    // refetch - button to refresh the request again
    const { data:notes, loading, error, refetch} = useFetch("/notes")

    // editing the note or null means creating a new note
    const [editing, setEditing] = useState(null)

    // error from creating, editing, and deleting
    const [actionError, setActionError] = useState("")

    // searching and selecting the tag
    const [search, setSearch] = useState("")
    const [tagFilter, setTagFilter] = useState("all")

    // CREATE NOTE
    // here form is the data that user enters in the noteCreationForm
    const createNote = async (form)=>{
        try{
            setActionError("")
            await api.post("/notes", form)
            refetch()
            return true
        }catch (err){
            setActionError(err.response?.data?.message || "couldn't create note")
            return false
        }
    }

    // UPDATE NOTE
    const updateNote = async(form)=>{
        try{
            setActionError("")
            await api.patch(`/notes/${editing._id}`, form)
            setEditing(null)
            refetch()
            return true
        }catch (err){
            setActionError(err.response?.data?.message || "couldn't update the note")
            return false
        }
    }

    // togglepin
    const handleTogglePin = useCallback(
        async (note) =>{
            try{
                setActionError("")
                await api.patch(`/notes/${note._id}`, {isPinned: !note.isPinned})
                refetch()
            }catch (err){
                setActionError(err.response?.data?.message || "couldn't update pin")
            }
        },[refetch]
    )

    // DELETE NOTE
    const handleDelete = useCallback(
        async (id) =>{
            try{
                setActionError("")
                await api.delete(`/notes/${id}`)
                refetch()
            }catch (err){
                setActionError(err.response?.data?.message || "couldn't delete the note")
            }
        }, [refetch]
    )

    const handleEdit = useCallback((note)=> setEditing(note),[])

    //FILTERING THE NOTES USING THE TAGS
    // only recompute when notes, search or tagFilter change
    const visibleNotes = useMemo(()=>{
        if(!notes) return []
        // take the searched item as q
        const q = search.trim().toLowerCase()

        return notes.filter((n)=>{
            // tagFilter is the tag we selected in the dropdown
            const matchesTag = tagFilter === 'all' || n.tag === tagFilter
            // suppose i search milk - it checks = empty OR milk is in title OR milk is in body
            const matchesSearch = !q || n.title.toLowerCase().includes(q) || (n.body || "").toLowerCase().includes(q)
            return matchesTag && matchesSearch
        })
    }, [notes,search, tagFilter])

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
            {actionError && <p style={{color:"crimson"}}>{actionError}</p>}
            <div style={{display:'flex', gap:8, marginBottom:12}}>
                <input placeholder="search" value={search} onChange={(e)=> setSearch(e.target.value)} />
                <select value={tagFilter} onChange={(e)=> setTagFilter(e.target.value)}>
                    <option value="all">all</option>
                    <option value="work">work</option>
                    <option value="personal">personal</option>
                    <option value="study">study</option>
                </select>
            </div>
            {loading && <p>Loading...</p>}
            {error && <p style={{color:"crimson"}}>{error}</p>}
            <ul style={{padding:0}}>
                {/* showing the cards that are matched with search and chosen tag*/}
                {visibleNotes.map((note)=>(
                    <NoteItem key={note._id} note={note} onEdit={handleEdit} onDelete={handleDelete} onTogglePin={handleTogglePin}/>
                ))}
            </ul>
            {!loading && !error && visibleNotes.length ===0 && <p>No notes found.</p>}
        </div>
    )
}