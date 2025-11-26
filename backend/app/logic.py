import os
from dotenv import load_dotenv, find_dotenv
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate
from langchain_pinecone import PineconeVectorStore

# Load env vars
_ = load_dotenv(find_dotenv())

# Configuration
INDEX_NAME = "rag-doc"

def get_rag_response(query_text):
    """
    Takes a query text, searches Pinecone, and returns the LLM answer.
    """
    try:
        # 1. Setup Embeddings (Needed to turn query into numbers)
        embeddings_model = OpenAIEmbeddings(
            model="text-embedding-3-small"
        )

        # 2. Connect to Pinecone
        vector_store = PineconeVectorStore(
            index_name=INDEX_NAME, 
            embedding=embeddings_model
        )

        # 3. Setup LLM (The "Brain")
        llm = ChatOpenAI(
            model="gpt-3.5-turbo", 
            temperature=0.0
        )

        # 4. Create Retriever
        # "k": 3 means "Get me the top 3 most relevant chunks"
        retriever = vector_store.as_retriever(
            search_type="similarity",
            search_kwargs={"k": 3} 
        )

        # 5. Create Prompt
        prompt = ChatPromptTemplate.from_template("""
        Answer the user's question based ONLY on the following context. If the question asked is not related to the context provided, just say that you don't know.

        <context>
        {context}
        </context>

        Question: {input}
        """)

        # 6. Build & Run Chain
        document_chain = create_stuff_documents_chain(llm, prompt)
        retrieval_chain = create_retrieval_chain(retriever, document_chain)
        
        response = retrieval_chain.invoke({"input": query_text})
        
        return response["answer"]

    except Exception as e:
        print(f"Error inside RAG Logic: {e}")
        raise e
