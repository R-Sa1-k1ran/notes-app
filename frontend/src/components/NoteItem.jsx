import {memo} from 'react'
import { Link } from 'react-router-dom'

function NoteItem({note, onEdit, onDelete, onTogglePin}){

    return(
        <li style={{border: '1px solid #ccc', padding:10, marginBottom:8, listStyle:'none'}}>
            <Link to={`/notes/${note._id}`} >
                <strong>{note.isPinned ? "📌 ":""}{note.title}</strong>
            </Link>{" "}
            <em>{note.tag}</em>
            <p>{note.body}</p>
            <button onClick={()=> onTogglePin(note)}>{note.isPinned ? "unpin" : "pin"}</button>{" "}
            <button onClick={()=> onEdit(note)}>Edit</button>{" "}
            <button onClick={()=> onDelete(note._id)}>Delete</button>
        </li>
    )
}

export default memo(NoteItem)