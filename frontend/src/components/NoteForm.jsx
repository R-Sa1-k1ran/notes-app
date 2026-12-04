import {useState, useEffect, useRef} from 'react'

const empty = {title:'', body:'', tag:'personal'}

export default function NoteForm({initial, onSubmit, onCancel}){
    // taking state from parent to edit || creating new note
    const [form, setForm] = useState( initial || empty)
    const [submitting, setSubmitting] = useState(false)
    const titleRef = useRef(null)

    // automatically puts the cursor in the input when form appears on screen
    useEffect(()=>{
        titleRef.current?.focus()
    }, [])

    // if anything change in inputs - handleChange
    const handleChange = (e)=>{
        //destructering name and value
        const {name, value} = e.target;
        // name and values store in the setForm
        // updating the state of a form, ...f - copies all existing fields and create object
        // ({}) - indicates the return an object
        setForm((f)=>({...f, [name]:value}))

    }

    // hanling the submit - when click on submit button
    // handling means - arrow funtion
    const handleSubmit = async (e)=>{
        e.preventDefault()
        setSubmitting(true)
        // handing the present form data to the parent
        const ok = await onSubmit(form)
        setSubmitting(false)
        // if handing the data to the parent and no data from the parent - empty the state
        if( ok && !initial){
            setForm(empty)
            titleRef.current?.focus()
        }
    }
    return(
        <form onSubmit={handleSubmit} style={{display:'grid', gap:8, marginBottom:20}}>
            <input ref={titleRef} name='title' placeholder='title' value={form.title} onChange={handleChange} required/>
            <textarea name='body' placeholder='body' value={form.body} onChange={handleChange}></textarea>
            <select name='tag' value={form.tag} onChange={handleChange}>
                <option value="personal">personal</option>
                <option value="work">work</option>
                <option value="study">study</option>
            </select>
            <div style={{display:'flex', gap:8}}>
                <button type='submit' disabled={submitting}>{initial? "save the Note":"create Note"}</button>
                <button type='button' onClick={onCancel}>Cancel</button>
            </div>
        </form>
    )
}