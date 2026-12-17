// it replaces the app.jsx

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
// createContext - creates a data container
// useContext - reads the shared data
// useEffect - runs side effects(event listeners, api calls)
// useCallback - keeps the function identity stable in between the renders, but UI changes/re-renders
import api from "../api"
import useLocalStorage from "../hooks/useLocalStorage"
import { useToast} from "../context/ToastContext"
// redux imports
import { useDispatch } from "react-redux";
import { sessionCleared } from "../store/actions";

// create a container
const AuthContext = createContext(null)
// main function with children(everything inside it)
export function AuthProvider({children}){
    const [token, setToken] = useLocalStorage("token", null)// key and intial value
    const [user, setUser] = useLocalStorage("user", null)
    //check for token is there or not
    const [checking, setChecking] = useState(Boolean(token)) // return true if there token
    //notification pop up
    const toast = useToast()
    // dispatch usage from redux
    const dispatch = useDispatch()

    //login 
    const login = useCallback((newToken, newUser)=>{
        setToken(newToken)
        setUser(newUser)
    },[setToken, setUser])

    //logout
    const logout = useCallback(()=>{
        setToken(null);
        setUser(null);
        dispatch(sessionCleared())
    }, [setToken, setUser, dispatch])

    // forced logout defnition- if the token expires (useEffect)
    // if the user unauthorized, this interceptor triggers
    // listen for the api call(from api.interseptor.response.use()) and perform the clearSection function
    useEffect(()=>{
        const handleForced = ()=>{
            logout();
            // pop up
            toast.info("Session expired. Please log in again")
        }
        window.addEventListener("auth:logout", handleForced)
        return ()=> window.removeEventListener("auth:logout", handleForced)
    }, [logout,toast])

   
    //verify the token on first load
    //if we open the app at start, it automatically runs without the sign in, means token not expired
    // same checking here with sample request and backend will give the response
    // if backend sends 401(no token, unauthorised) - return to interceptor - return to app.jsx(Effect 1)
    useEffect(()=>{
        if(!token){
            setChecking(false)
            return
        }
        // flag replaces the eslint-disable for setUser
        let cancelled = false
        api
            .get("/auth/me")
            .then((res)=>{
                if(!cancelled) setUser(res.data.user)
            })
            .catch(()=>{})
            .finally(()=>{
                if(!cancelled) setChecking(false)
            })
        return () => cancelled = true
    },[])

    // Context value ( how the data hands to components => value)
    // create new Object until any of them in the []list got change
    const value = useMemo(
        ()=> ({token, user, checking, login, logout}),
        [token, user, checking, login, logout]
    )
    // value is avilable to all components inside
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// useAuth hook
// if any component grab the auth data(token, user, checking, login, logout) - it warns if it use in the wrong place
// the component should wrap in <AuthProvider>
// example - const {user, logout} = useAuth() use like this in any components
export function useAuth(){
    const Ctx = useContext(AuthContext);
    if(!Ctx) throw new Error("useAuth must be used inside <AuthProvider>")
    return Ctx 
}
