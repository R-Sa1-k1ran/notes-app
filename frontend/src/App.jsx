import { useEffect, useState} from "react";
import Login from './components/Login'
import uselocalStorage from "./hooks/useLocalStorage";
import api from "./api";
// on updating react routes
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import NotesPage from "./pages/NotesPage";
import NoteDetailPage from "./pages/NoteDetailPage";
import NotFound from "./pages/NotFound";


export default function App(){
    const[token, setToken] = uselocalStorage("token", null)
    const[user, setUser] = uselocalStorage("user", null)
    const[checking, setChecking] = useState(Boolean(token))

    //clearing the session
    const clearSession = ()=>{
            setToken(null)
            setUser(null)
        }

    // if the user unauthorized, this interceptor triggers
    // listen for the api call(from api.interseptor.response.use()) and perform the clearSection function
    useEffect(()=>{
        window.addEventListener("auth:logout", clearSession)
        return ()=> window.removeEventListener("auth:logout", clearSession)

    }, [])

    //verify the token on first load
    //if we open the app at start, it automatically runs without the sign in, means token not expired
    // same checking here with sample request and backend will give the response
    // if backend sends 401(no token, unauthorised) - return to interceptor - return to app.jsx(Effect 1)
    
    useEffect(()=>{
        if(!token){
            setChecking(false)
            return
        }
        api
        .get("/auth/me")
        .then((res)=> setUser(res.data.user))
        .catch(()=> {})
        .finally(()=> setChecking(false))
    },[])
    
    const handleLogin = (newToken, newUser)=>{
        setToken(newToken)
        setUser(newUser)
     }
    
    if(checking) return <p style={{padding:20}}>Checking Session...</p>
    if(!token) return <Login onLogin = {handleLogin} />

    return(
        <Routes>
            {/* layout routes don't have paths, they are wrappers*/}
            <Route element={<GuestRoute token={token}/>}> {/*avoids from re-login*/}
                <Route path="/login" element={<Login onLogin={handleLogin}/>}/>
            </Route>

            <Route element={<ProtectedRoute token={token}/>}> {/*not token? redirect to /login*/}
                <Route element={<Layout user={user} onLogout={clearSession}/>}> {/*standard layout for notes app, like a navbar*/}
                    <Route index element={<NotesPage/>}/>
                    <Route path="notes/:id" element={<NoteDetailPage/>}/>
                </Route>
            </Route>

            <Route path="*" element={<NotFound/>}/>
        </Routes>
    )
}

