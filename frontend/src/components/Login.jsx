import { useState } from "react";
import api, { errorMessage } from "../api";
import "./login.css"
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext"

// main function
function Login(){
// take the login and toast from useAuth instead as prop
    const {login} = useAuth()
    const toast = useToast()

    // veriable declaration - loading and error are common, data here - form and isRegister
    const [isRegister, setIsRegister] = useState(false)
    const [form, setForm] = useState({name:'', email:'',password:''})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // any change in the form - create a new object with name:value
    const handleChange =(e)=>{
        setForm({...form, [e.target.name]:e.target.value})
    }

    //on submiting the form
    const handleSubmit = async (e)=>{
        e.preventDefault()   // removes the overall page loading
        setLoading(true)     // eliminates the double submission
        setError(null)

        // try block - sends login/register req to server, 
        // axios is used to send req for that axios need endpoint and payload
        // if succeed it returns user, token to parent(App.jsx)
        try{
            const endPoint = isRegister? '/auth/register':'/auth/login'
            const payload = isRegister? {name:form.name, email:form.email, password:form.password}
                :{email:form.email, password:form.password}
            
            //sending the req with data with post method
            const res = await api.post(endPoint, payload)
            
            // received response it stored in the res
            // send this response to parent(App.jsx)
            login(res.data.token, res.data.user)
            toast.success(`Welcome,${res.data.user.name}`)

        }catch (err){
            setError(errorMessage(err, "Login failed")) // shows the actual error
        }finally{
            setLoading(false)
        }
    }
    return(
        <div className="auth-page">
    <div className="auth-card">
      <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
      <p className="auth-sub">
        {isRegister ? "Start keeping your notes in one place." : "Log in to see your notes."}
      </p>

      {error && (
        <p className="auth-error">
          {Array.isArray(error) ? error.join(", ") : error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {isRegister && (
          <div className="auth-field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        </div>

        <div className="auth-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
        </div>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Please wait..." : isRegister ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="auth-switch">
        {isRegister ? "Already have an account?" : "New here?"}{" "}
        <button type="button" onClick={() => { setIsRegister(!isRegister); setError(null) }}>
          {isRegister ? "Log in" : "Create an account"}
        </button>
      </p>
    </div>
  </div>
    )
}

export default Login