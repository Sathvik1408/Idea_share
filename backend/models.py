from sqlalchemy import Column, Integer, String, Text, ForeignKey
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True)
    password = Column(String)

class Post(Base):
    __tablename__ = "posts"
    id = Column(Integer, primary_key=True)
    image = Column(String)
    category = Column(String)
    description = Column(Text)
    user_id = Column(Integer, ForeignKey("users.id"))

class Contribution(Base):
    __tablename__ = "contributions"
    id = Column(Integer, primary_key=True)
    post_id = Column(Integer, ForeignKey("posts.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    idea = Column(Text)
    usage = Column(Text)
    suggestion = Column(Text)
