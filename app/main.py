from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from bson import ObjectId
import motor.motor_asyncio
import os
MONGO_URL = os.getenv(
    "MONGO_URL",
    "mongodb+srv://arunpatel174986_db_user:aitr@cluster0.pdks0vy.mongodb.net/?appName=Cluster0",
)
DB_NAME = os.getenv("DB_NAME", "ai_flashcards_db")
COLLECTION_NAME = "flashcards"


app = FastAPI(title="AI Flashcard Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
collection = db[COLLECTION_NAME]


class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)


class FlashcardIn(BaseModel):
    topic: str = Field(..., description="Topic/category of the flashcard (e.g. Python, History)")
    question: str = Field(..., description="Question shown on the front side of the card")
    answer: str = Field(..., description="Answer shown on the back side of the card")
    tags: Optional[List[str]] = Field(default_factory=list, description="Optional list of tags")


class Flashcard(FlashcardIn):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


@app.get("/api/flashcards", response_model=List[Flashcard])
async def list_flashcards(topic: Optional[str] = None):
    """Return all flashcards, optionally filtered by topic."""
    query = {}
    if topic:
        query["topic"] = topic

    items: List[Flashcard] = []
    async for doc in collection.find(query).sort("_id", -1):
        items.append(Flashcard(**doc))
    return items


@app.post("/api/flashcards", response_model=Flashcard, status_code=201)
async def create_flashcard(card: FlashcardIn):
    """Create a new flashcard."""
    doc = card.model_dump()
    result = await collection.insert_one(doc)
    created = await collection.find_one({"_id": result.inserted_id})
    return Flashcard(**created)


@app.delete("/api/flashcards/{card_id}")
async def delete_flashcard(card_id: str):
    """Delete a flashcard by its id."""
    try:
        oid = ObjectId(card_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid flashcard id")

    result = await collection.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    return {"ok": True}


@app.get("/health")
async def health():
    """Simple health check endpoint."""
    try:
        await db.command("ping")
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


app.mount("/", StaticFiles(directory="static", html=True), name="static")


