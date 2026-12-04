import {useState, useEffect, useCallback} from 'react'
import api from '../api'

export default function useFetch(url){
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [tick, setTick] = useState(0)

    useEffect(()=>{
        // creating object tha let's you cancel the in-flight requests with don't getting response
        const controller = new AbortController
        setLoading(true)
        setError(false)
    
    //send this request along the controller's signal
    api.get(url, {signal: controller.signal})
       .then((res)=> setData(res.data.data ?? res.data))
       .catch((err)=>{
        if(err.code === "ERR_CANCELED")return; // ignore aborted requests
        setError(err.response?.data?.message || err.message)
       })
       .finally(()=>{
        if(!controller.signal.aborted) setLoading(false)
       })
    return ()=> controller.abort() // clean up on unmount or url change

},[url, tick])
// crating the re run effect by changing the tick
// useCallback - keep the same button for every re renders
const refetch = useCallback(()=> setTick((t)=> t+1),[]) 

return {data,setData, loading, error, refetch}
}