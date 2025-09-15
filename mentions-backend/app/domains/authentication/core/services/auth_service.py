from typing import Optional, Dict
from datetime import datetime, timedelta
import jwt
import bcrypt
import uuid
import os

from app.shared_kernel.common.database.in_memory_store import DatabaseManager


class User:
    def __init__(self, id: str, email: str, password_hash: str, name: str = None, created_at: datetime = None):
        self.id = id
        self.email = email
        self.password_hash = password_hash
        self.name = name or email.split('@')[0]
        self.created_at = created_at or datetime.utcnow()
        self.is_active = True


class AuthService:
    def __init__(self):
        self.db = DatabaseManager()
        self.user_repo = self.db.get_repository("users")
        self.session_repo = self.db.get_repository("sessions")
        self.secret_key = os.getenv('JWT_SECRET_KEY', 'fallback-secret-key-for-development-only')
    
    def hash_password(self, password: str) -> str:
        return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def verify_password(self, password: str, password_hash: str) -> bool:
        return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))
    
    def create_user(self, email: str, password: str, name: str = None) -> User:
        existing_user = self.get_user_by_email(email)
        if existing_user:
            raise ValueError("User with this email already exists")
        
        user_id = str(uuid.uuid4())
        password_hash = self.hash_password(password)
        
        user = User(
            id=user_id,
            email=email,
            password_hash=password_hash,
            name=name
        )
        
        self.user_repo.save(user_id, user)
        return user
    
    def get_user_by_email(self, email: str) -> Optional[User]:
        users = self.user_repo.find_all()
        for user in users:
            if user.email == email and user.is_active:
                return user
        return None
    
    def get_user_by_id(self, user_id: str) -> Optional[User]:
        return self.user_repo.find_by_id(user_id)
    
    def authenticate_user(self, email: str, password: str) -> Optional[User]:
        user = self.get_user_by_email(email)
        if user and self.verify_password(password, user.password_hash):
            return user
        return None
    
    def create_access_token(self, user_id: str, expires_delta: timedelta = None) -> str:
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(hours=24)
        
        to_encode = {
            "sub": user_id,
            "exp": expire,
            "iat": datetime.utcnow()
        }
        
        return jwt.encode(to_encode, self.secret_key, algorithm="HS256")
    
    def verify_token(self, token: str) -> Optional[str]:
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=["HS256"])
            user_id: str = payload.get("sub")
            if user_id is None:
                return None
            return user_id
        except jwt.PyJWTError:
            return None
    
    def create_session(self, user_id: str, token: str) -> str:
        session_id = str(uuid.uuid4())
        session_data = {
            "id": session_id,
            "user_id": user_id,
            "token": token,
            "created_at": datetime.utcnow(),
            "is_active": True
        }
        
        self.session_repo.save(session_id, session_data)
        return session_id
    
    def invalidate_session(self, session_id: str) -> bool:
        session = self.session_repo.find_by_id(session_id)
        if session:
            session["is_active"] = False
            self.session_repo.save(session_id, session)
            return True
        return False
