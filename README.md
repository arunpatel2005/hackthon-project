## AI Flashcard Generator (FastAPI + MongoDB + HTML/CSS/JS)

Simple **AI Flashcard Generator** web app.  
Backend uses **FastAPI + MongoDB**, frontend is **pure HTML/CSS/JavaScript**.

You can create, view, and delete flashcards (Topic + Question + Answer + Tags).

---

### 1. Requirements

- **Python 3.10+** installed (check with `python --version`)
- **MongoDB** running locally (default connection `mongodb://localhost:27017`)

You do **not** need any external AI API key. The project is ready to run locally.

---

### 2. Install Python packages

In PowerShell, go to your project folder and create a virtual environment:

```powershell
cd A:\mongo
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

You only need to do this once. Next time, just activate the environment:

```powershell
cd A:\mongo
.venv\Scripts\activate
```

---

### 3. Make sure MongoDB is running

If you have `mongod` installed manually, you can run:

```powershell
mongod
```

If you installed MongoDB as a Windows service, just ensure it is started from the **Services** panel.

The app uses:
- Database: `ai_flashcards_db`
- Collection: `flashcards`

---

### 4. Run the FastAPI server

From the same virtual environment:

```powershell
cd A:\mongo
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see a message that the server is running on `http://127.0.0.1:8000`.

---

### 5. Open the frontend

- Open your browser and go to: `http://127.0.0.1:8000/`
- You will see:
  - **Form** to create flashcards (Topic, Question, Answer, Tags)
  - **List** of your saved flashcards

You can:
- Add a new flashcard
- Click a flashcard row to highlight the answer
- Delete a flashcard with the **Delete** button

Everything is stored in MongoDB.

---

### 6. API endpoints (for learning / testing)

- **GET** `/api/flashcards` – list all flashcards  
  Optional query: `?topic=Python` to filter by topic.

- **POST** `/api/flashcards` – create a new flashcard  
  Example JSON:

  ```json
  {
    "topic": "Python Basics",
    "question": "What is a variable in Python?",
    "answer": "A named reference that points to a value stored in memory.",
    "tags": ["python", "beginner"]
  }
  ```

- **DELETE** `/api/flashcards/{id}` – delete by ID

You can also open the interactive FastAPI docs at: `http://127.0.0.1:8000/docs`

