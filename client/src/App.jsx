
import { useState,useEffect } from 'react'
import { Routes, Route,useNavigate } from "react-router-dom";
import Prediction from './components/prediction';
import NewCustomerForm from "./components/NewCustomerForm";


function App() {
const [serverMsg,setServerMsg]=useState("");
const [customersList,setCustomersList]=useState([]);
const [customerName, setCustomerName] = useState("");
const [customerId, setCustomerId] = useState("");
const [error,setError]=useState("");

const navigate=useNavigate();

useEffect(()=>{    
  let ignore = false; // 1. Starts as false for this effect run

  async function get_customers_list(){
      const res=await fetch("http://localhost:8000/customers");
      const data=await res.json();

   // 3. Runs LATER when fetch finishes: only updates if still active
    if (!ignore){ 
      setCustomersList(data);
   }
}
  get_customers_list(); 

// 2. Returned to React: React calls this on unmount or before re-running
  return () => {
    ignore = true;
  }

},[]);

async function checkServer(){
   const res=await fetch("http://localhost:8000/hello");
   const data=await res.json();
   setServerMsg(data.message)
}

async function addCustomer() {

   setError("");

   const cleanId=customerId.trim();
   const cleanName=customerName.trim();

   if (!cleanId || !cleanName) {
     setError("Please enter both ID and name");
     return;
  }
  if (Number.isNaN(Number(cleanId))) {
    setError("ID must be a valid number");
    return;
  }

   try {
         const res=await fetch("http://localhost:8000/createCustomer",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
               id:Number(cleanId),
               name:cleanName
            })
         });

         if(!res.ok){
            throw new Error(`Server failed to fetch: ${res.status}`)
         }

         const newCustomer=await res.json();
         if(!newCustomer )
            throw new Error("Unexpected response format from server")

         setCustomersList(prev=>[...prev,newCustomer]);

         setCustomerId("");
         setCustomerName("");

   } catch (error) {
      setError(error.message);
   }

}
return (
 <Routes>
   <Route path="/" element={(
    <div className="min-h-screen bg-amber-600  flex-col p-3">
     <h1 className='mb-5'>REACT = FASTAPI</h1>
     <h2>gitHub branch add-heading</h2>
     <h3>branch-1 via terminal</h3>
     <h4>branch-2 via vscode</h4>

     <button type="button" onClick={checkServer} className='border outline-2 bg-amber-100 '>say hello</button>
     {serverMsg && <p>Server Replied:<strong>{serverMsg}</strong></p>}

     <h1>adding customer:</h1>
     <input 
       className='border-2 black  text-center font-bold' 
       type="text"
       name="customer_name"
       placeholder='enter name' 
       value={customerName}
       onChange={(e)=>setCustomerName(e.target.value)}
       />
     <input 
        className='border-2 black  text-center ml-3 font-bold' 
        type="text" 
        name="customer_id" 
        placeholder='enter id' 
        value={customerId}
        onChange={(e)=>setCustomerId(e.target.value)}
     />
     <button 
       className='border-2 black ml-3 bg-blue-500 px-2'
       type='button' 
       onClick={addCustomer}>
       add customer
       </button>

      <h1>customers lists</h1>
       {customersList.map((customer)=>{
        return <p key={customer.id}>
           {customer.id}:{customer.name}
        </p>
     })}

     {error && <p>{error}</p>}

     <Prediction/>
      
      <button type="button" onClick={() => navigate("/new-customer")}>
          NEW CUSTOMER
        </button>

    </div>
  )} >
  </Route>

 <Route path="/new-customer" element={<NewCustomerForm/>} />

 </Routes>
)
}

export default App


