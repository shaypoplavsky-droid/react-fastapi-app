import { useState} from 'react'

function Prediction() {

    const [visits,setVisits]=useState("");
    const [minutes,setMinutes]=useState("");
    const [prediction,setPrediction]=useState(null);
    const [error,setError]=useState("");


    async function getPrediction() {

        setError("");
        setPrediction(null);

        const cleanVisits=visits.trim();
        const cleanMinutes=minutes.trim();

        // 1. Catch empty boxes first
        if (!cleanVisits || !cleanMinutes) {
            setError("Please enter both visits and minutes");
            return;
           }
        // 2. Catch decimals (like 3.5) or invalid inputs
        if( (!Number.isInteger(Number(cleanVisits))) || (!Number.isInteger(Number(cleanMinutes)))){ 
           setError("pls enter whole numbers");
           return
        }

        try {
            const res=await fetch(`http://localhost:8000/model?visits=${cleanVisits}&minutes=${cleanMinutes}`)
            if(!res.ok)
              throw new Error(`HTTP ERROR:${res.status}`);
            const result=await res.json();
            if(result!==0 && result!==1)
                throw new Error("Unexpected response format from server")

            setPrediction(result);
        } catch (error) {
            setError(error.message)
        }
    }

  return (
    <div>
       <h1>MODEL PREDICTION</h1>
       <input className='border black text-center font-black'
         type='number'
         name="visits"
         placeholder='customer visits'
         value={visits}
         onChange={(e)=>setVisits(e.target.value)}
         />

        <input className='border black text-center font-black ml-3'
         type='number'
         name="minutes"
         placeholder='minutes in store'
         value={minutes}
         onChange={(e)=>setMinutes(e.target.value)}
         />

         <button className='border-2 black ml-3 bg-blue-500 px-2'
         type='button'
         onClick={getPrediction}>
          get purchase prediction
         </button>

       {prediction!==null && (<p>prediction:{prediction===1?"will buy":"will not buy"}</p>)}
     
       {error && <p>{error}</p>}
    </div>
  )
}

export default Prediction
