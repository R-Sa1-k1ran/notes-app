// logged-in users shouldn't see the login page
// without it, a logged in user - after typing the url /login he can see again login page, the page is to avoid that

import {Navigate, Outlet, useLocation} from "react-router-dom"

export default function GuestRoute({token}){
    // take where user want to go(end point -url)
    const location = useLocation()
    // if there is token don't show the login even after user manually enter the /login endpoint
    if(token){
        // redirect to same(location.state?.from?.pathname) page or home(/) page
        const to = location.state?.from?.pathname || "/"
        return <Navigate to={to} replace />
    }
    return <Outlet />

}