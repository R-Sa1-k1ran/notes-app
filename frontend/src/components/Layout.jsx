// it's like a navbar, after login standard layout
//Nav section

import {NavLink, Outlet} from "react-router-dom"

export default function Layout({user, onLogout}){
    return(
        <div style={{ maxwidth: 700, margin: "0 auto", padding:20}}>
            <header style={{ display: "flex", justifyContent:"space-between", alignItems: 'center'}}>
                <nav>
                    <NavLink to="/" end style={({isActive}) => ({fontWeight: isActive ? "bold" : "normal"})}>Notes</NavLink>
                </nav>
                <div>
                    <span>Hello, {user?.name}</span>
                    <button onClick={onLogout}>Logout</button>
                </div>
            </header>
            <hr />
            {/* upto now nav section, then onwards body section */}
            <Outlet />
        </div>
    )
}