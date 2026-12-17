// Global notification system
// a small pop up that appears in a corner like "Welcome, Bhavani", and diappers there own
// uses same pattern as useAuth() - Context, Provider, custom hook

import { createContext, useContext, useReducer, useRef, useCallback, useMemo } from "react";

// CONTEXT
const ToastContext = createContext(null)

// the reducer - takes the list and action and gives the new list
// components can't mofify the list, they can give instructions only and reducer produces the new list
// each item=>{id:1, message: "Welcome, bhavani", type:"success/error/info"} in the toast
function reducer(state, action){
    switch (action.type){
        case "add":
            return [...state, action.toast] // new array with all old toasts plus new one
        case "remove":
            return state.filter((t)=>t.id !== action.id) // new array keeping every toast except the one with thar id
        default:
            return state;// unknown action change nothing
    }
}
// it shows with different colours for different toasts
const colors = { success:'#1b7f3b', error:'#b3261e', info:'#333'}


// PROVIDER
export function ToastProvider({children}){
    // toasts is the current list and dispatch sends actions to the reducer
    const[toasts, dispatch] = useReducer(reducer, [])
    // counter for unique ids. ref is used since changing it shouln't trigger refresh(re-render)
    const nextId = useRef(0)
    // function that removes a toast by id
    const dismiss = useCallback((id)=> dispatch({type:"remove", id}),[])

    const show = useCallback((message, type, duration)=>{
        //increments the counter
        const id = ++nextId.current;
        // adds toast to the list
        dispatch({type:"add", toast:{id, message, type}});
        //after duration milliseconds removes it automatically
        setTimeout(()=> dispatch({type:"remove", id}), duration)
    },[]);

    //The public API
    //stable object: consumers never re-render when the toast list changes
    const toastApi = useMemo(()=>({
    success: (msg)=> show(msg, "success", 3000), // 3 seconds
    error: (msg)=> show(msg, "error", 6000),
    info: (msg)=> show(msg, "info", 4000), 
    }),[show]);

    return(
        <ToastContext.Provider value={toastApi}>
            {children}
            <div  aria-live="polite" style={{position: "fixed", right:16, bottom:16, display:"grid", gap:8, zIndex:1000}}>
                {toasts.map((t)=>(<div key={t.id} role="status" style={{background:colors[t.type], color:"white", padding:"10px 14px",
                borderRadius: 6, display:"flex", gap:12, alignItems: "center", maxWidth:320
                }}>
                    <span style={{flex:1}}>{t.message}</span>
                    <button onClick={()=> dismiss(t.id)} aria-label="Dismiss"
                        style={{background:"none", border:"none", color:"white", cursor:"pointer"}}>x</button>
                </div>))}
            </div>
        </ToastContext.Provider>
    );
}

// CUSTOM HOOK
export function useToast(){
    const ctx = useContext(ToastContext)
    if(!ctx) throw new Error("useToast must be used inside the <ToastProvider>")
    return ctx
}

