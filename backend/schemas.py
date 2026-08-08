from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class HistoryBase(BaseModel):
    url: str
    title: str

class HistoryCreate(HistoryBase):
    pass

class History(HistoryBase):
    id: int
    processed_at: datetime
    owner_id: int

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    histories: List[History] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class VideoProcessRequest(BaseModel):
    url: str
