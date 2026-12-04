import axios from "axios";

// adding the "/" to start of the final url
const api = axios.create({baseURL:'/'})

// request interceptor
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
        if(err.response?.status === 401){
            window.dispatchEvent(new Event("auth:logout"))
        }
        return Promise.reject(err)
    }
)

export default api

