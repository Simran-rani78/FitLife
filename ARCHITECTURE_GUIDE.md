# FitLife - Architecture & Flow Diagrams

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          FITLIFE APPLICATION                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐        ┌──────────────────────────┐
│      FRONTEND (React)        │        │   BACKEND (Node/Express) │
│                             │        │                          │
│ ┌─────────────────────────┐ │        │ ┌────────────────────┐  │
│ │      Pages             │ │        │ │   API Routes       │  │
│ │ - Landing              │ │        │ │ - /api/v1/users    │  │
│ │ - Dashboard            │ │        │ │ - /api/v1/nutrition│  │
│ │ - Nutrition            │ │        │ │ - /api/v1/workouts│  │
│ │ - Workout              │ │        │ │ - /api/v1/progress│  │
│ │ - Progress             │ │        │ └────────────────────┘  │
│ │ - Profile              │ │        │                          │
│ └─────────────────────────┘ │        │ ┌────────────────────┐  │
│                             │        │ │  Controllers       │  │
│ ┌─────────────────────────┐ │        │ │ - userController   │  │
│ │   Context API           │ │        │ │ - nutritionCtrl    │  │
│ │ - AuthContext           │ │        │ │ - workoutCtrl      │  │
│ │ - ThemeContext          │ │        │ │ - progressCtrl     │  │
│ │ - NotificationContext   │ │        │ └────────────────────┘  │
│ └─────────────────────────┘ │        │                          │
│                             │        │ ┌────────────────────┐  │
│ ┌─────────────────────────┐ │        │ │   Middleware       │  │
│ │   Components            │ │        │ │ - Authentication   │  │
│ │ - Navbar                │ │        │ │ - Error Handling   │  │
│ │ - ChartWidget           │ │        │ │ - Rate Limiting    │  │
│ │ - HealthSummary         │ │        │ └────────────────────┘  │
│ │ - NutritionCard         │ │        │                          │
│ └─────────────────────────┘ │        │ ┌────────────────────┐  │
│                             │        │ │    Database        │  │
│ ┌─────────────────────────┐ │        │ │    (MongoDB)       │  │
│ │   Services              │ │        │ │ - Users            │  │
│ │ - api.js (Axios)        │ │        │ │ - NutritionLogs    │  │
│ └─────────────────────────┘ │        │ │ - WorkoutLogs      │  │
│                             │        │ │ - Progress         │  │
│ ┌─────────────────────────┐ │        │ └────────────────────┘  │
│ │   Custom Hooks          │ │        │                          │
│ │ - useFetchNutrition     │ │        │ ┌────────────────────┐  │
│ │ - useVoiceLog           │ │        │ │  External APIs     │  │
│ └─────────────────────────┘ │        │ │ - Edamam (Foods)   │  │
│                             │        │ │ - API Ninjas (Ex)  │  │
│ Port: 5173 (Dev)            │        │ │ - Unsplash (Imgs)  │  │
│ Vercel (Production)         │        │ └────────────────────┘  │
│                             │        │                          │
│ Tech Stack:                 │        │ Port: 3000               │
│ - React 18                  │        │ Tech Stack:              │
│ - Tailwind CSS              │        │ - Express 4.18           │
│ - Framer Motion             │        │ - MongoDB 8              │
│ - Recharts                  │        │ - JWT 9.0.2              │
│ - React Router              │        │ - Bcryptjs 2.4           │
│ - Axios                     │        │                          │
│ - React Icons               │        │                          │
└─────────────────────────────┘        └──────────────────────────┘
        │                                       │
        │◄──────── HTTP/REST/JSON ────────────►│
        │                                       │
        └─────────────────────────────────────┘
```

---

## User Authentication Flow

```
┌─────────────┐
│   User      │
│  Registers  │
└──────┬──────┘
       │
       ▼
┌──────────────────────┐
│  Frontend Form       │
│ - Email              │
│ - Password           │
│ - Confirm Password   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────────┐
│  Backend /api/v1/users/register  │
│                                  │
│ 1. Validate inputs               │
│ 2. Check if user exists          │
│ 3. Hash password (bcryptjs)      │
│ 4. Save to MongoDB               │
│ 5. Generate JWT token            │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────┐
│  Return JWT Token    │
│  + User Info         │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────────┐
│  Frontend                         │
│ 1. Store JWT in localStorage     │
│ 2. Set Authorization header      │
│ 3. Redirect to Dashboard         │
└──────────────────────────────────┘
```

---

## Data Flow Example: Adding a Food

```
User Types "Chicken" in Search
        │
        ▼
┌──────────────────────────────────────┐
│  Debounce (400ms wait)               │
│  → Prevents excessive API calls      │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Frontend: api.get(/nutrition/search)│
│  - Includes search query: "chicken"  │
│  - Includes JWT token in headers     │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Backend Route Handler               │
│ /api/v1/nutrition/search             │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Middleware: Verify JWT              │
│ - Check token is valid               │
│ - Extract user ID                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  nutritionController.search()        │
│ - Receives search query              │
│ - Calls Edamam API                   │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Edamam External API                 │
│ - Returns 20 food results            │
│ - Each with: name, calories,         │
│   protein, fat, carbs                │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Backend: Transform Response         │
│ - Parse Edamam format                │
│ - Send back to frontend              │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Frontend: Render Results            │
│ - Display food cards with macros     │
│ - Each card clickable                │
└──────────────────────────────────────┘
```

---

## Adding a Food Entry Flow

```
User Clicks "Add Food" on a Search Result
        │
        ▼
┌──────────────────────────────────────┐
│  Frontend Modal/Form                 │
│ - Select meal type:                  │
│   • Breakfast                        │
│   • Lunch                            │
│   • Dinner                           │
│   • Snack                            │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  User Confirms, Frontend sends:      │
│ POST /api/v1/nutrition/log           │
│ {                                    │
│   foodName: "Chicken Breast",        │
│   calories: 165,                     │
│   protein: 31,                       │
│   fat: 3.6,                          │
│   carbs: 0,                          │
│   servingSize: "100g",               │
│   mealType: "lunch",                 │
│   date: "2024-05-01"                 │
│ }                                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Backend: Verify JWT + Validate Data │
│ - Check token valid                  │
│ - Check required fields              │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  MongoDB Insert                      │
│ - Save to NutritionLog collection    │
│ - Link to current user ID            │
│ - Include timestamp                  │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Backend Response: Success           │
│ - Return saved entry with ID         │
│ - HTTP 201 (Created)                 │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  Frontend:                           │
│ - Show success toast notification    │
│ - Add to "Today's Log" list          │
│ - Update macro totals                │
│ - Clear search results               │
└──────────────────────────────────────┘
```

---

## Database Schema Relationships

```
┌─────────────────────┐
│     USERS           │
├─────────────────────┤
│ _id (ObjectId)      │
│ email               │
│ password (hashed)   │
│ name                │
│ height              │
│ targetCalories      │
│ targetProtein       │
│ createdAt           │
│ updatedAt           │
└──────┬──────────────┘
       │
       │ One User → Many Logs
       │
       ├─────────────────────────────────────┐
       │                                     │
       ▼                                     ▼
┌──────────────────────┐          ┌──────────────────────┐
│  NUTRITIONLOGS       │          │   WORKOUTLOGS        │
├──────────────────────┤          ├──────────────────────┤
│ _id (ObjectId)       │          │ _id (ObjectId)       │
│ userId (FK)          │          │ userId (FK)          │
│ foodName             │          │ exerciseName         │
│ calories             │          │ sets                 │
│ protein              │          │ reps                 │
│ fat                  │          │ weight               │
│ carbs                │          │ duration (minutes)   │
│ mealType             │          │ caloriesBurned       │
│ date                 │          │ date                 │
│ createdAt            │          │ createdAt            │
└──────────────────────┘          └──────────────────────┘
       ▲                                    ▲
       │                                    │
       └────────────┬──────────────────────┘
                    │
                    │ One User → Many Progress Records
                    │
                    ▼
        ┌──────────────────────┐
        │    PROGRESS          │
        ├──────────────────────┤
        │ _id (ObjectId)       │
        │ userId (FK)          │
        │ weight               │
        │ height               │
        │ bmi (calculated)     │
        │ bodyFat%             │
        │ chest                │
        │ waist                │
        │ hips                 │
        │ date                 │
        │ createdAt            │
        └──────────────────────┘
```

---

## Feature Breakdown

### Dashboard
```
What Happens When User Lands on Dashboard:
┌──────────────────────────────────────────────┐
│ 1. Frontend makes 4 concurrent API calls:    │
│    - GET /nutrition/logs?date=TODAY          │
│    - GET /progress?limit=1                   │
│    - GET /nutrition/summary?days=7           │
│    - GET /workouts/summary?days=7            │
│                                              │
│ 2. All requests include JWT token            │
│                                              │
│ 3. Backend:                                  │
│    - Verifies JWT for each request           │
│    - Queries MongoDB for user's data         │
│    - Filters by userId and date              │
│    - Calculates totals and averages          │
│    - Returns aggregated data                 │
│                                              │
│ 4. Frontend:                                 │
│    - Uses Promise.allSettled (one failure    │
│      doesn't break the whole page)           │
│    - Renders Recharts with data              │
│    - Shows loading state while fetching      │
│                                              │
│ 5. User sees:                                │
│    - Today's calorie intake                  │
│    - Macro breakdown (Protein, Fat, Carbs)   │
│    - Latest weight & BMI                     │
│    - 7-day nutrition trends                  │
│    - 7-day workout trends                    │
│    - Recent food & workout logs              │
└──────────────────────────────────────────────┘
```

### Nutrition Page
```
Feature Stack:
┌─────────────┐
│   Search    │ ◄── User types food name
└──────┬──────┘
       │ Debounced (400ms)
       ▼
┌─────────────────────────────────────┐
│ Edamam API Integration              │
│ - Sends: { query: "chicken" }       │
│ - Receives: 20 food options         │
│ - Each with full macro data         │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────┐
│  Display Results │
│  (Food Cards)   │
└──────┬──────────┘
       │
       ├─► Click "Add" ─────────────────┐
       │                                │
       │                     ┌──────────▼──────────┐
       │                     │ Choose Meal Type    │
       │                     │ Breakfast/Lunch/etc │
       │                     └──────────┬──────────┘
       │                                │
       │                     ┌──────────▼──────────┐
       │                     │ Save to Database    │
       │                     │ (via API POST)      │
       │                     └──────────┬──────────┘
       │                                │
       │                     ┌──────────▼──────────┐
       │                     │ Show Toast (Success)│
       │                     │ Update Today's List │
       │                     │ Refresh Totals      │
       │                     └─────────────────────┘
       │
       ├─► Delete Entry ────────────────┐
       │                                │
       │                     ┌──────────▼──────────┐
       │                     │ DELETE API Call     │
       │                     │ Remove from DB      │
       │                     └──────────┬──────────┘
       │                                │
       │                     ┌──────────▼──────────┐
       │                     │ Update UI List      │
       │                     │ Recalculate Totals  │
       │                     └─────────────────────┘
       │
       └─► View Today's Summary
           ├─ Total Calories
           ├─ Total Protein
           ├─ Total Fat
           └─ Total Carbs
```

---

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│          SECURITY IMPLEMENTATION                        │
└─────────────────────────────────────────────────────────┘

Layer 1: HTTPS/TLS
    └─► Encrypts data in transit

Layer 2: CORS
    └─► Only allows requests from approved origins
    └─► Prevents cross-site request forgery

Layer 3: Helmet Middleware
    └─► Sets security HTTP headers
    └─► Prevents clickjacking, XSS attacks

Layer 4: Rate Limiting
    └─► Limits API requests per IP
    └─► Prevents brute force attacks

Layer 5: Authentication (JWT)
    ├─► Users sign in
    ├─► Receive JWT token with expiry
    ├─► Token sent with every request
    └─► Backend verifies token validity

Layer 6: Password Hashing
    ├─► Passwords never stored in plain text
    ├─► bcryptjs creates salted hash
    └─► Even database admins can't see passwords

Layer 7: Authorization
    ├─► Check JWT token exists & is valid
    ├─► Extract user ID from token
    └─► Query DB with user ID filter
        (User can only see own data)

Layer 8: Error Handling
    └─► Don't expose internal errors to user
    └─► Return generic "Invalid credentials" messages
```

---

## Why This Architecture?

```
Frontend (React) + Backend (Express)
├─ Separation of Concerns
│  ├─ Frontend: UI/UX
│  └─ Backend: Logic/Security
│
├─ Scalability
│  ├─ Can scale frontend independently (CDN)
│  └─ Can scale backend independently (load balancer)
│
├─ Security
│  ├─ Backend handles sensitive data
│  ├─ Frontend never stores secrets
│  └─ Backend verifies every request
│
├─ Reusability
│  ├─ Backend API can be used by mobile app
│  ├─ Backend API can be used by other frontends
│  └─ Easy to add new clients (web, mobile, etc)
│
└─ Deployment
   ├─ Frontend: Deploy to Vercel (static content)
   └─ Backend: Deploy to server (dynamic content)
```

---

## Common HTTP Status Codes Used

```
200 OK
└─► Request succeeded

201 Created
└─► Resource successfully created

400 Bad Request
└─► Invalid input from user

401 Unauthorized
└─► Missing or invalid JWT token

403 Forbidden
└─► User authenticated but not authorized

404 Not Found
└─► Resource doesn't exist

429 Too Many Requests
└─► Rate limit exceeded

500 Internal Server Error
└─► Backend error
```

