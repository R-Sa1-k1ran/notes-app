// it's like a navbar, after login standard layout
//Nav section

import {NavLink, Outlet, useNavigate} from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useToast} from "../context/ToastContext"

export default function Layout(){
    // add user, logout and toast from useAuth instead of prop
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()

    //hadlelogout function - when user click on logout button
    // define logout since onLogout removed due to useAuth()
    const handleLogout = ()=>{
        navigate("/", {replace: true});
        logout();
        toast.info("Logged out")
    }

    return(
        <div style={{ maxwidth: 700, margin: "0 auto", padding:20}}>
            <header style={{ display: "flex", justifyContent:"space-between", alignItems: 'center'}}>
                <nav>
                    <NavLink to="/" end style={({isActive}) => ({fontWeight: isActive ? "bold" : "normal"})}>Notes</NavLink>
                </nav>
                <div>
                    <span>Hello, {user?.name}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </header>
            <hr />
            {/* upto now nav section, then onwards body section */}
            <Outlet />
        </div>
    )
}