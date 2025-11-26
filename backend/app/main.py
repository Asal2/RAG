import os
from dotenv import load_dotenv,find_dotenv
_=load_dotenv(find_dotenv())

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from langchain_community.document_loaders import PyMuPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_pinecone import PineconeVectorStore
from pinecone import Pinecone, ServerlessSpec
from langchain_core.messages import HumanMessage, AIMessage
from app.logic import get_rag_response


app = FastAPI()

embeddings_model = OpenAIEmbeddings(
    openai_api_key=os.getenv("OPENAI_API_KEY"),
    model="text-embedding-3-small"
)

pinecone_api_key = os.getenv("PINECONE_API_KEY")
os.environ['PINECONE_API_KEY'] = pinecone_api_key

pc = Pinecone(api_key=pinecone_api_key)

index_name = "rag-doc"
if not pc.has_index(index_name):
    pc.create_index(
        name=index_name,
        dimension=1536,  # Dimension for text-embedding-3-small
        metric="cosine",
        spec= ServerlessSpec(
            cloud="aws",
            region="us-east-1",
        )
    )

# --- CORS Configuration ---
origins = [
    "http://localhost:5173",  # Default Vite frontend port
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = './uploads'
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)


# --- Pydantic Models (for request/response bodies) ---
class UploadResponse(BaseModel):
    filename: str
    message: str
    namespace: str

class Query(BaseModel):
    text: str
    namespace: str  # The client must send the namespace it wants to query
    # history: list  # New: List of previous messages for context

class QueryResponse(BaseModel):
    answer: str

@app.get("/")
def read_root():
    return {"message": "Dynamic RAG API with OpenAI and Pinecone is running."}

@app.get("/files")
def list_uploaded_files():
    if not os.path.exists(UPLOAD_DIR):
        return []
    return [f for f in os.listdir(UPLOAD_DIR) if os.path.isfile(os.path.join(UPLOAD_DIR, f))]

@app.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):

    #check file type to be 
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    if os.path.exists(file_path):
        return UploadResponse(
            filename=file.filename,
            message="Error! File with the same name already exists. Skipping upload.",
            namespace="global"
        )

    try:
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving file: {str(e)}")
    
    try:
        print(f"Processing {file_path}")
        #Load the document

        loader = PyMuPDFLoader(file_path)

        docs = loader.load()
        print(f"Successfully loaded {len(docs)} pages.")
        

        #chunk documents

        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size = 1000,
            chunk_overlap = 200,
            separators=["\n\n", "\n", " ", ""],
        )

        chunks = text_splitter.split_documents(docs)
        print(f"Document split into {len(chunks)} chunks.")

        print(chunks)

        PineconeVectorStore.from_documents(
            documents=chunks,
            embedding=embeddings_model,
            index_name=index_name
        )

        print("Document successfully embedded and stored in Pinecone.")


        # what does this do?
        return UploadResponse(
            filename=file.filename,
            message=f"Successfully processed {len(chunks)} chunks.",
            namespace="global" # <--- THIS WAS MISSING AND WOULD CAUSE A CRASH
        )
        
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")



@app.post("/query", response_model=QueryResponse)
async def handle_query(query: Query):
    """
    Now this is super clean! It just calls the function from rag.py
    """
    if not query.text:
        raise HTTPException(status_code=400, detail="Missing 'text' in request.")
        
    try:
        # CALL YOUR NEW FILE HERE
        answer = get_rag_response(query.text)
        return QueryResponse(answer=answer)
        
    except Exception as e:
        print(f"Error in /query: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
# @app.post("/query", response_model=QueryResponse)
# async def handle_query(query: Query):
#     if not query.text:
#         raise HTTPException(status_code=400, detail="Missing 'text' in request.")
        
#     try:
#         # --- NEW: Process History for LangChain ---
#         # We need to convert the simple JSON list into LangChain Message objects
#         langchain_history = []
#         for msg in query.history:
#             if msg['role'] == 'user':
#                 langchain_history.append(HumanMessage(content=msg['content']))
#             elif msg['role'] == 'bot':
#                 langchain_history.append(AIMessage(content=msg['content']))

#         # Pass the processed history to logic
#         answer = get_rag_response(query.text, langchain_history)
        
#         return QueryResponse(answer=answer)
        
#     except Exception as e:
#         print(f"Error in /query: {e}")
#         raise HTTPException(status_code=500, detail=str(e))