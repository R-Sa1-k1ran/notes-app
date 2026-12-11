// screen for single note - detail page

import { useState } from "react"
import {Link, useNavigate, useParams} from "react-router-dom"
import api from "../api"
import useFetch from "../hooks/useFetch"

export default function NoteDetailPage(){
    // useParams gives the object, not single value -> destructuring the object, that means -> take id from object {id}
    // const params = useParams(); const id = params.id OR simply, {id} = useParams()[both are same, way of writing is different]
    // params means parameter(after part of the : in the url) of the url and when you see use infront - it is a hook
    const {id} = useParams ()
    // function for redirecting after an action
    const navigate = useNavigate()
    // take the data property and store in the note
    const {data:note, loading, error} = useFetch(`/notes/${id}`)
    //hold an error message for the delete action
    const [actionError, setActionError] = useState("")

    //delete handler
    const handleDelete = async()=>{
        // confirmation popup to confirm the user to delete the note
        // [cancel ok] if cancel-false and ok-true, here ! means reverse
        if(!window.confirm("Delete this note?")) return;
        try{
            await api.delete(`/notes/${id}`);
            navigate("/")
        }catch (err){
            setActionError(err.respond?.data?.message || "Could not delete note")
        }
    }

    // handling each state(note, loading and error)
    if(loading) return <p>Loading...</p>
    if(error){
        return(
            <div>
                <p style={{color:"crimson"}}>{error}</p>
                <Link to="/"> Back to notes</Link>
            </div>
        )
    }
    if(!note) return null;
    
    return (
        <div>
            <Link to="/"> Back to notes</Link>
            <h2>{note.isPinned ? "📌": ""}
                {note.title}<small>({note.tag})</small>
            </h2>
            {/* whiteSpace: pre-wrap => shown exactly as typed with given spaces */}
            <p style={{whiteSpace:"pre-wrap"}}>{note.body}</p>
            <p>
                {/* converts the timestamp into a readable local date and time*/}
                <small>Created {new Date(note.createdAt).toLocaleString()}</small>
            </p>
            {actionError && <p style={{color: "crimson"}}>{actionError}</p>}
            <button onClick={handleDelete}>Delete</button>
        </div>
    )

}