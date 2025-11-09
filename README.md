# ✅ AI Wiki Quiz Generator

A full-stack web application that generates multiple-choice quizzes (MCQs) from any Wikipedia article URL using the Google Gemini LLM. It supports real-time quiz generation, history tracking, and detailed quiz review.

### Demo

![Generate Quiz](./screenshots/Homepage.png)

---

## ✨ Features

- ✅ **Wikipedia Scraper** – extracts clean text from public Wikipedia pages  
- ✅ **LLM-Powered Quiz Generation** – automatically produces 5–10 MCQs based on article content  
- ✅ **Persistent Storage** – quizzes saved in PostgreSQL for future access  
- ✅ **History View** – see previously generated quizzes  
- ✅ **Detailed Review Modal** – inspect all questions, answers, explanations, and difficulty levels  

---

## 💻 Tech Stack

| Layer       | Technology |
|-------------|------------|
| Frontend    | React + Vite + TailwindCSS |
| Backend     | FastAPI, SQLAlchemy |
| Database    | PostgreSQL |
| AI Model    | Google Gemini (`google-generativeai` SDK) |

---

## 🛠️ API Endpoints

The backend runs at: **http://127.0.0.1:8000**

| Method | Endpoint          | Description |
|--------|------------------|-------------|
| `POST` | `/generate_quiz` | Scrapes Wikipedia, generates a quiz using Gemini, saves to database |
| `GET`  | `/history`       | Returns a list of previously stored quizzes (id, title, timestamp) |
| `GET`  | `/quiz/{id}`     | Returns full quiz details (questions, answers, explanations) |

---

## 🧪 Testing the API (cURL examples)
