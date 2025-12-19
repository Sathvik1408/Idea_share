from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from database import Base, engine, SessionLocal
from models import User, Post, Contribution
from auth import hash_password, verify_password, create_token, decode_token
import shutil, os

# Request schemas
class AuthRequest(BaseModel):
    username: str
    password: str

Base.metadata.create_all(bind=engine)

app = FastAPI()

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    """Verify JWT token and return user_id"""
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    return user_id

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ===== AUTHENTICATION ENDPOINTS =====

@app.post("/register")
def register(request: AuthRequest):
    """Register a new user"""
    db = SessionLocal()
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.username == request.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    if len(request.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    user = User(username=request.username, password=hash_password(request.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return {"message": "User registered successfully", "user_id": user.id}

@app.post("/login")
def login(request: AuthRequest):
    """Login user and return JWT token"""
    db = SessionLocal()
    user = db.query(User).filter(User.username == request.username).first()
    
    if not user or not verify_password(request.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    token = create_token({"user_id": user.id, "username": request.username})
    return {"access_token": token, "token_type": "bearer", "user_id": user.id}

@app.get("/me")
def get_profile(user_id: int = Depends(get_current_user)):
    """Get current user profile"""
    db = SessionLocal()
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "username": user.username}

# ===== POST ENDPOINTS =====

@app.post("/posts")
async def create_post(
    image: UploadFile = File(...),
    category: str = Form(...),
    description: str = Form(...),
    user_id: int = Depends(get_current_user)
):
    """Create a new post (requires authentication)"""
    db = SessionLocal()
    path = f"{UPLOAD_DIR}/{image.filename}"
    with open(path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    post = Post(image=path, category=category, description=description, user_id=user_id)
    db.add(post)
    db.commit()
    db.refresh(post)
    return {"message": "Post created", "post_id": post.id}

@app.get("/posts")
def get_posts(search: str = ""):
    """Get all posts with optional search"""
    db = SessionLocal()
    posts = db.query(Post).filter(Post.description.contains(search)).all()
    
    # Convert to dict for JSON serialization
    result = []
    for post in posts:
        user = db.query(User).filter(User.id == post.user_id).first()
        result.append({
            "id": post.id,
            "image": post.image,
            "category": post.category,
            "description": post.description,
            "user_id": post.user_id,
            "username": user.username if user else "Unknown"
        })
    return result

@app.post("/contribute")
def contribute(
    post_id: int,
    idea: str,
    usage: str,
    suggestion: str,
    user_id: int = Depends(get_current_user)
):
    """Add a contribution to a post (requires authentication)"""
    db = SessionLocal()
    
    # Verify post exists
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    c = Contribution(
        post_id=post_id,
        user_id=user_id,
        idea=idea,
        usage=usage,
        suggestion=suggestion
    )
    db.add(c)
    db.commit()
    return {"message": "Contribution added"}

@app.get("/contributions/{post_id}")
def get_contributions(post_id: int):
    """Get all contributions for a post"""
    db = SessionLocal()
    contributions = db.query(Contribution).filter(Contribution.post_id == post_id).all()
    
    result = []
    for c in contributions:
        user = db.query(User).filter(User.id == c.user_id).first()
        result.append({
            "id": c.id,
            "idea": c.idea,
            "usage": c.usage,
            "suggestion": c.suggestion,
            "username": user.username if user else "Unknown"
        })
    return result

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
