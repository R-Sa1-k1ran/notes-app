import {useState, useEffect} from 'react'

export default function uselocalStorage(key, intialValue){
    const [value, setValue] = useState(()=>{
        try{
            const stored = localStorage.getItem(key)
            return stored !== null? JSON.parse(stored): intialValue

        }catch{
            return intialValue
        }
    })

    useEffect (()=>{
        try{
            if( value === null || value === undefined){
                return localStorage.removeItem(key)
            }else{
                localStorage.setItem(key, JSON.stringify(value))
            }
                
        }catch{}
    }, [key, value])

    return [value, setValue]
}