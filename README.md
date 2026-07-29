# FitLife - Full-Stack AI-Powered Fitness & Nutrition Tracker

FitLife is a modern, responsive full-stack web application designed to help users track their fitness journey, log meals and workouts, analyze health metrics, and receive personalized AI-powered fitness coaching.

---

## 🌟 Key Features

### 1. 📊 Smart Dashboard & Printable Health Reports
* **Daily & Weekly Overview:** At-a-glance visualization of daily calorie balance, macronutrient distribution, workout duration, and BMI status.
* **Interactive Charts:** Dynamic area and bar graphs rendering weekly calorie intake and workout frequency.
* **Export / Print Report:** Built-in 1-click **Export Report** button that formats your weekly health and progress summary into a clean, printable layout.

### 2. 🤖 Personalized AI Fitness Coach
* **24/7 AI Health Assistant:** Interactive AI coaching modal that generates customized recommendations based on your current weight, height, and fitness goals.
* **1-Day Meal Blueprint:** Automated sample breakfast, lunch, dinner, and snack suggestions tailored to your daily calorie and protein targets.
* **Workout Splits:** Tailored beginner, intermediate, or advanced workout regimens based on your goals.
* **Quick Questions:** Instant answers to common fitness, recovery, and nutrition questions.

### 3. 🎙️ Voice Meal Logging (NLP)
* **Hands-Free Logging:** Integrated voice recognition that parses natural language meal inputs (e.g., *"log 200g chicken breast"* or *"add 1 cup oatmeal"*).
* **Instant Food Query:** Automatically fills and logs food items and quantities without manual typing.

### 4. 🥗 Nutrition Tracking
* **Extensive Food Database:** Search thousands of foods powered by the **Edamam Database API**.
* **Macronutrient Breakdown:** Real-time tracking of Calories, Protein, Carbohydrates, and Fats against daily customized targets.
* **Quick Popular Logs:** Pre-loaded high-protein, breakfast, and snack shortcuts for fast entry.

### 5. 🏋️ Workout Logging & Exercise Search
* **Exercise Discovery:** Search exercises by target muscle group or difficulty level via **API Ninjas**.
* **Detailed Activity Logs:** Track sets, repetitions, weight, duration, and estimated calories burned.
* **Weekly Training Volume:** Visual feedback on consistency and workout frequency.

### 6. 📈 Body Progress & BMI Analytics
* **Health Metrics:** Record body weight, height, BMI, body fat percentage, and measurements over time.
* **Historical Trends:** Interactive line charts showing your weight transformation trajectory.

### 7. 🎨 Premium UI & Responsive Design
* **Light & Dark Mode:** Seamless system-responsive or user-controlled theme switching.
* **Glassmorphism & Micro-Animations:** Polished interface powered by **Tailwind CSS** and **Framer Motion**.

---

## 🛠️ Technology Stack

### **Frontend**
* **Framework:** React 18 (Vite)
* **Styling:** Tailwind CSS, PostCSS
* **Animations:** Framer Motion
* **Charts & Visualizations:** Recharts
* **Icons:** React Icons (`react-icons/hi`)

### **Backend**
* **Runtime:** Node.js & Express.js
* **Database:** MongoDB & Mongoose ORM
* **Authentication:** JSON Web Tokens (JWT) & bcryptjs
* **Security & Performance:** Helmet, CORS, Express Rate Limit

### **External API Integrations**
* **Edamam Nutrition API:** Food database and nutrient analysis.
* **API Ninjas Exercise API:** Comprehensive exercise library.
* **Unsplash API:** Dynamic fitness photography and hero images.

---

## 📁 Project Structure

```
FitLife/
├── backend/
│   ├── config/          # MongoDB database configuration
│   ├── controllers/     # Route handler logic (users, nutrition, workouts, progress)
│   ├── middleware/      # Authentication, rate limiting, and error handling
│   ├── models/          # Mongoose schemas (User, NutritionLog, WorkoutLog, Progress)
│   ├── routes/          # Express API route endpoints
│   ├── utils/           # External API helper integrations
│   └── server.js        # Backend server entry point
│
└── frontend/
    ├── public/          # Static assets and manifest
    └── src/
        ├── components/  # Reusable UI components (Navbar, AICoachModal, Hero, etc.)
        ├── context/     # React Context (Auth, Theme, Notifications)
        ├── hooks/       # Custom hooks (useVoiceLog, useFetchNutrition)
        ├── pages/       # Route views (Dashboard, Nutrition, Workout, Progress, Auth)
        ├── services/    # Axios HTTP API client and interceptors
        └── styles/      # Global Tailwind CSS and design tokens
```

---

## 🚀 Getting Started (Local Development)

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB** (Local instance or MongoDB Atlas cluster connection string)

### 1. Clone the Repository
```bash
git clone https://github.com/prajjwalrai/Fitness-tracker.git
cd Fitness-tracker
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory based on `.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# Optional External API Keys (for enhanced search features)
EDAMAM_APP_ID=your_edamam_app_id
EDAMAM_API_KEY=your_edamam_api_key
API_NINJAS_KEY=your_api_ninjas_key
UNSPLASH_ACCESS_KEY=your_unsplash_access_key

CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
In a new terminal window:
```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend development server:
```bash
npm run dev
```

Visit `http://localhost:5173` in your browser to explore the application.

---

## 🔒 API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/users/register` | Register new user account | No |
| `POST` | `/api/v1/users/login` | Authenticate user & get JWT token | No |
| `GET` | `/api/v1/users/profile` | Get current user profile & goals | Yes |
| `GET` | `/api/v1/nutrition/search` | Search food items via Edamam | Yes |
| `POST` | `/api/v1/nutrition/log` | Log meal entry | Yes |
| `GET` | `/api/v1/nutrition/summary` | Get weekly/daily nutrition summary | Yes |
| `GET` | `/api/v1/workouts/search` | Search exercises by muscle group | Yes |
| `POST` | `/api/v1/workouts/log` | Log workout session | Yes |
| `GET` | `/api/v1/workouts/summary` | Get workout frequency & duration statistics | Yes |
| `POST` | `/api/v1/progress` | Record body weight & measurements | Yes |
| `GET` | `/api/v1/progress/summary` | Retrieve progress charts & BMI data | Yes |

---

## 📄 License
This project is licensed under the MIT License.
