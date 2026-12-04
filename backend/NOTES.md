react format:
// three useState Hooks that create the state: data, loading, error
const [data, setData] = useState(null)
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

useEffect(()=>{
  const fetchData = async ()=>{
    try{
      const res = await fetch('/api/notes',{headers:{authorization:`Bearer ${token}`}})
    const json = await res.json()
    setData = (json.data)
    }catch (err){
      setError = err.message
    }finally{
      setLoading(false)
    }
  }
  fetchData()
},[])