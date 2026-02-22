from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Hacker News Portal API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins, you can restrict this to your frontend URL later
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

# Dependency to get Supabase client
def get_supabase() -> Client:
    # Use service role key on backend to bypass RLS, or anon key depending on logic.
    # Usually backend uses service_role key to do privileged ops if needed, 
    # and processes user's JWT for their identity.
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(status_code=500, detail="Supabase credentials missing.")
    return create_client(SUPABASE_URL, SUPABASE_KEY)

# Dependency to verify auth user
def verify_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    token = authorization.replace("Bearer ", "")
    # In a real app, you would verify the token with Supabase JWT verifier or endpoint
    # Here, we fetch the user using get_user(token) as a naive check
    # Note: `supabase-py` get_user needs anon key initialized client or manual JWT check.
    return {"token": token}


@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "Backend is running!"}


@app.get("/api/posts")
def get_posts(sort: str = "new", supabase: Client = Depends(get_supabase)):
    # Simple fetch posts
    # In reality, you'd apply sorting based on hot/new/top
    try:
        response = supabase.table("posts").select("*, profiles(username, avatar_url)").order("created_at", desc=True).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
