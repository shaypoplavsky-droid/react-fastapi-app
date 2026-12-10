import {useState} from 'react'

function NewCustomerForm() {
  const [name,setName]=useState("");
  const [age,setAge]=useState("");
  const [email,setEmail]=useState("");
  const [error,setError]=useState("");
  const [customer,setCustomer]=useState({cus_name:"",cus_age:"",cus_email:""});
  const [displayCustomer,setDisplayCustomer]=useState(false);

async function handleSubmit(e){

    setError("");
    setDisplayCustomer(false);

   e.preventDefault();

   const cleanName=name.trim();
   const cleanAge=Number(age);
   const cleanEmail=email.trim();

   if(!cleanName || !cleanAge || !cleanEmail){
      setError("pls enter fields input")
      return
   }

   if (cleanAge < 18 || cleanAge > 90) {
    setError("Age must be between 18 and 90");
    return;
   }

try {
    
   const res=await fetch("http://127.0.0.1:8000/new-customers",{
       method:"POST",
       headers:{"Content-Type":"application/json"},
       body:JSON.stringify({
          name:cleanName,
          age:cleanAge,
          email:cleanEmail
       })
   });

   if(!res.ok)
     throw new Error("HTTP RES:failed to fetch")

   const customer=await res.json();
   if(!customer)
     throw new Error("failed to create new customer")
    
   setCustomer({cus_name:customer.name,cus_age:customer.age,cus_email:customer.email});
   setDisplayCustomer(true);
   setName("");
   setAge("")
   setEmail("")


} catch (err) {
    setError(err.message);
}
}

  return (
    <div  className='min-h-screen bg-amber-400 flex flex-col  pt-44 items-center'>
       <h1><strong>REGISTRATION FORM</strong></h1>
       <form  className='border-4 rounded-2xl border-black w-2xs h-96 flex flex-col items-center gap-5' action="" onSubmit={handleSubmit} >
          <label  htmlFor="name">name:</label>
          <input 
           className='border-2 font-bold rounded text-center'
           type="text" id="name" 
           name="name"  
           placeholder='name' 
           value={name}
           onChange={(e)=>setName(e.target.value)}
           />

          <label  htmlFor="age">age:</label>
          <input 
            className='border-2 font-bold rounded text-center w-52'
            type="number" id="age" 
            name="age"  
            placeholder='age' min={18} max={90} 
            value={age}
            onChange={(e)=>setAge(e.target.value)}/>

          <label  htmlFor="email">email:</label>
          <input 
            className='border-2 font-bold rounded text-center'
            type="text" id="email" 
            name="email"  placeholder='email' 
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            />
          <button type="submit" className='border-2 px-2 bg-emerald-400'>submit</button>
       </form>

       {displayCustomer && 
       <div>
        <p>Name: {customer.cus_name}</p>
       <p>Age: {customer.cus_age}</p>
       <p>Email: {customer.cus_email}</p>
        </div>}

       {error && <p>{error}</p>}

    </div>
  )
}

export default NewCustomerForm
