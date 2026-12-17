// it allows only login users should see the content
// if token is there it allows, if not shows /login 

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// navigate - component redirect user to another url
// Outlet - placeholder that renders the child route nested inside this one
// useLocation - a hook that returns info about present url(path, query string, etc.)

// suppose i'm at /home but I click /careers -> means /home/careers, here /login replace the /careers 
// since /careers protected with token, so first /home/login - if login success /home/careers shows
export default function ProtectedRoute(){
    //take the token from useAuth instead of prop
    const {token} = useAuth()
    // grabs the url's endpoint, where user want to go
    const location = useLocation()
    // if no token redirect to /login
    if(!token){
        // replace - replace the login in place of careers
        // state={{from: location}} saves after the login
        return <Navigate to="/login" replace state={{from:location}} />
    }
    //if token exit move to next route
    return <Outlet />
}