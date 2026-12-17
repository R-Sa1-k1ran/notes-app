import axios from "axios";

// adding the "/" to start of the final url
const api = axios.create({baseURL:'/api'})

// request interceptor - takes one function for req and two for res(res and error)
// atach the token to every request
// config - it is the request setting(URL, method, headers, body)
api.interceptors.request.use((config)=>{
    // take the token from localStorage
    const raw = localStorage.getItem("token")
    if(raw){
        const token = JSON.parse(raw)
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// response interceptor
// if the token expired or invalid, log out globally
api.interceptors.response.use(
    (res)=> res,
    (err)=>{
        // take the failed req URl - if not - empty string
        const url = err.congig?.url || ""
        const isAuthForm = url.startsWith('/auth/login') || url.startsWith('/auth/register')
        // generate the event( if response from server is 401), that will call in App.jsx - auth:logout 
        if(err.response?.status === 401 && !isAuthForm){
            window.dispatchEvent(new Event("auth:logout"))
        }
        return Promise.reject(err)
    }
)

// when request fails - error object looks different depending on why it failed
// this helper turns different shapes to - readable message string
// takes err and additional fallback(something went wrong) text
export const errorMessage = (err, fallback ="something went wrong") =>{
    // case 1 - if the server gives the error
    if(err.response?.data?.message) return err.response.data.message
    // the server never replied
    // without this the user only see "something went wrong" for even server problem.
    if(err.request && !err.response) return "Cannot reach the server, check your connection"
    //anything else like any bug in try block
    return fallback

}

export default api

