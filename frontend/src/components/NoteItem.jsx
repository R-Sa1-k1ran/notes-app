import {memo} from 'react'

function NoteItem({note, onEdit, onDelete}){
    console.log("NoteItem render:", note.title)
    return(
        <li style={{border: '1px solid #ccc', padding:10, marginBottom:8, listStyle:'none'}}>
            <strong>{note.title}</strong><em>{note.tag}</em>
            <p>{note.body}</p>
            <button onClick={()=> (onEdit(note))}>Edit</button>{" "}
            <button onClick={()=> (onDelete(note._id))}>Delete</button>
        </li>
    )
}

export default memo(NoteItem)