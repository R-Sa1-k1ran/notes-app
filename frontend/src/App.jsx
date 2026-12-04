import { useEffect} from "react";
import Login from './components/Login'
import NotesList from './components/NotesList'
import uselocalStorage from "./hooks/useLocalStorage";


export default function App(){
    const[token, setToken] = uselocalStorage("token", null)
    const[user, setUser] = uselocalStorage("user", null)

    // if the user unauthorized, this interceptor triggers
    useEffect(()=>{
        const handleLogout = ()=>{
            setToken(null)
            setUser(null)
        }
        window.addEventListener("auth:logout", handleLogout)
        return ()=> window.removeEventListener("auth:logout", handleLogout)

    })
    
    const handleLogin = (newToken, newUser)=>{
        setToken(newToken)
        setUser(newUser)
     }
    const handleLogout = ()=>{
        setToken(null)
        setUser(null)
    }

    if(!token) return <Login onLogin = {handleLogin} />
    return(
        <div style={{maxWidth:'700px', margin:'0px auto',padding:'20px', fontFamily:'sans-serif'}}>
            <header style={{display:'flex', justifyContent:'space-between'}}>
                <h2>hello {user?.name}</h2>
                <button onClick={handleLogout}>Logout</button>
            </header>
            <NotesList />

        </div>
    )
}

