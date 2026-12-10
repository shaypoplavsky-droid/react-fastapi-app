from fastapi import FastAPI,Request
from pydantic import BaseModel,Field
from pathlib import Path
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient  # native async client in pymongo
import os #(built into Python—lets you read environment variables)
from dotenv import load_dotenv  #(reads your .env file and loads its key-value pairs into os.environ)


# Gets the exact folder where THIS Python file is saved
BASE_DIR = Path(__file__).resolve().parent

model=joblib.load(BASE_DIR/"model.pkl") #knn model
print("Model type:", type(model))
print("Model details:", model)
print("Columns expected:", getattr(model, "feature_names_in_", "Not stored"))
print("Number of columns:", getattr(model, "n_features_in_", "Unknown"))

load_dotenv()
MONGODB_URI=os.getenv("MONGODB_URI")
DB_NAME=os.getenv("DB_NAME_NEWCUSTOMER")
#check
if not MONGODB_URI:
    raise RuntimeError("MONGO_URI was not found in .env")

client=AsyncMongoClient(MONGODB_URI)
db=client[DB_NAME]
customers_collection=db["customers"]

app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/hello")
def home()->dict[str,str]:
    return {"message":"Hello FastApi"}

@app.get("/customers")
def get_customers()->list[dict[str,str|int]]:
    return [
          {"id":1 , "name":"dana"},
          {"id":2, "name":"yossi"}
    ]


@app.get("/model")
def get_model_predict(visits:int,minutes:int)->int:
    df=pd.DataFrame([{
        "visits":visits,
        "minutes":minutes
    }])
    prediction=model.predict(df)
    return  int(prediction[0])

class Customer(BaseModel):
    id:int
    name:str

@app.post("/createCustomer") 
def add_customer(customer:Customer)->dict[str,str|int]:
    return{"id":customer.id,"name":customer.name}

class CustomerCreate(BaseModel):
    name:str 
    age:int=Field(ge=18,le=90) #ge = greater than or equal to, le = less than or equal to
    email:str


@app.post("/new-customers",status_code=201)    
async def create_customer(customer: CustomerCreate, request: Request):
   # 1. Convert the Pydantic model into a standard Python dictionary
    customer_dict = customer.model_dump()

    # 2. Insert the dictionary into MongoDB and wait for the result
    result = await customers_collection.insert_one(customer_dict)

    # 3. Convert MongoDB's generated ObjectId to a plain string so JSON can serialize it
    customer_dict["_id"] = str(result.inserted_id)
    #In Python, customer_dict is a dict (dictionary)—not a JS object. Python dictionaries use square brackets [], never curly braces {}, to read or set a key:

    # 4. Return the saved document (FastAPI automatically sends status 201)
    return customer_dict
  
