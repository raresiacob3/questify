# 🚀 Questify – Gamified Quest Tracker  
A modern full-stack application built with **Spring Boot** & **React**, designed to turn everyday tasks into RPG-style quests.  
Earn XP, level up, filter quests, and enjoy a clean dark-mode UI.

---

## ✨ Features

### 🎯 Quest Management
- Add new quests (title, description, difficulty, XP)
- Update quest status:  
  **TODO → IN_PROGRESS → DONE**
- Delete quests
- Auto-refresh UI after updates

### 🔍 Smart Filtering & Search
- Filter quests by status
- Search quests by title
- Filters and search work together

### 🧩 Gamified User Profile
- Tracks **total XP**
- Automatic **level-up** system  
  `Level = (totalXp / 500) + 1`
- Animated progress bar for next level
- "Reset profile" button for demos

### 🗄️ Backend (Spring Boot)
- Spring Boot 3 + Java 17
- REST API
- H2 in-memory database
- Spring Data JPA
- Automatic demo data loader
- Clean package structure:

Runs at:
👉 http://localhost:8080

H2 console:
👉 http://localhost:8080/h2-console

JDBC: jdbc:h2:mem:questifydb

2️⃣ Frontend (React)
cd frontend
npm install
npm run dev


Runs at:
👉 http://localhost:5173

