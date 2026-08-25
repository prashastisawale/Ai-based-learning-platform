# Quick Reference Card - AI Learning Platform

## 🚀 Start Services (3 Commands)

```bash
# Terminal 1: Frontend (React)
cd frontend && npm run dev
# → http://localhost:5173

# Terminal 2: Backend (Spring Boot)
cd backend && mvn spring-boot:run
# → http://localhost:8080/api

# Terminal 3: AI Service (FastAPI)
cd ai-service && python main.py
# → http://localhost:8000
```

---

## 🔑 Test Flow (Copy-Paste Ready)

### 1. Register Student
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Student",
    "email": "alice@test.com",
    "password": "Test123!",
    "role": "STUDENT"
  }'
```

### 2. Register Instructor
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Instructor",
    "email": "bob@test.com",
    "password": "Test123!",
    "role": "INSTRUCTOR"
  }'
```

### 3. Login (Copy token from response)
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "bob@test.com", "password": "Test123!"}'
```
Response: `{"success":true,"data":{"token":"eyJh...","id":2,"email":"bob@test.com",...}}`

### 4. Create Category
```bash
curl -X POST http://localhost:8080/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Web Development",
    "description": "Learn web development technologies"
  }'
```

### 5. Create Course
```bash
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "React Fundamentals",
    "description": "Learn React from basics to advanced",
    "difficultyLevel": "BEGINNER",
    "duration": 120,
    "categoryId": 1
  }'
```

### 6. Publish Course
```bash
curl -X POST http://localhost:8080/api/courses/1/publish \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Login as Student & Enroll
```bash
# First, login as student
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@test.com", "password": "Test123!"}'

# Then enroll (replace STUDENT_TOKEN and COURSE_ID)
curl -X POST http://localhost:8080/api/enrollments/courses/1 \
  -H "Authorization: Bearer STUDENT_TOKEN_HERE"
```

### 8. Check Enrollments
```bash
curl -X GET http://localhost:8080/api/enrollments/students/1 \
  -H "Authorization: Bearer STUDENT_TOKEN_HERE"
```

---

## 📱 UI Test Flow (Browser)

1. Open http://localhost:5173
2. **Register** → Use any email/password
3. **Verify** → Check dashboard shows 0 enrollments
4. **Open Incognito** → Register instructor with different email
5. **As Instructor** → Navigate to "Create Course" (if implemented)
6. **As Student** → Browse courses, click "View Course"
7. **Enroll** → Click "Enroll" button
8. **Dashboard** → Should show course in "My Courses"

---

## 🔧 Common Tasks

### Add New Entity
1. Create `Entity.java` in `backend/src/main/java/com/ailearningplatform/entity/`
2. Create `EntityRepository.java` in repository folder
3. Create `EntityDTO.java` and `CreateEntityRequest.java` in dto folder
4. Create `EntityService.java` in service folder
5. Create `EntityController.java` in controller folder

### Restart Backend Cleanly
```bash
# Stop current Maven process (Ctrl+C)
cd backend
mvn clean compile
mvn spring-boot:run
```

### Check Database (H2 Console)
```
URL: http://localhost:8080/h2-console
JDBC URL: jdbc:h2:mem:ailearningdb
Driver: org.h2.Driver
User: sa
Password: (leave blank)
```

### Frontend Debug
- Open browser: http://localhost:5173
- Press F12 to open Developer Tools
- Check Console for errors
- Check Network tab for API calls
- Check Application → Storage for JWT token

### Check API Health
```bash
curl http://localhost:8080/api/health
```

---

## ⚙️ Environment Setup

**Java Version Check:**
```bash
javac -version    # Should show: javac 25.0.2
```

**Maven Version Check:**
```bash
mvn -version      # Should show: Apache Maven 3.8.x
```

**Node Version Check:**
```bash
node -v           # Should show: v18.x or higher
npm -v            # Should show: npm 10.x or higher
```

**React Dev Server Check:**
```bash
# Should show: Local: http://localhost:5173
```

---

## 🐛 Debugging

### Frontend Console Errors
- Check if backend is running
- Verify CORS is enabled in SecurityConfig
- Check Authorization header in Network tab
- Look for JWT token in localStorage

### Backend Compilation Errors
```bash
mvn clean compile -X    # -X for debug output
```

### Backend Runtime Errors
- Check console output for stack traces
- Check application logs in `target/logs/`
- Verify database connectivity
- Ensure all required ports are available

---

## 📊 Database Quick Reference

**Main Tables:**
- `user` - Platform users
- `course` - Courses
- `module` - Course modules
- `lesson` - Course lessons
- `enrollment` - Student enrollments
- `quiz` - Course assessments
- `question` - Quiz questions
- `quiz_attempt` - Student quiz submissions
- `quiz_answer` - Individual question answers
- `category` - Course categories

**Key Fields:**
- All tables have: `id`, `created_at`, `updated_at`
- Courses have: `instructor_id` (FK to user)
- Enrollments have: `student_id`, `course_id`, `completion_percentage`
- Quiz attempts have: `score`, `started_at`, `completed_at`

---

## 🎯 Development Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/feature-name
   ```

2. **Make Changes**
   - Update backend service/controller
   - Update frontend component/page
   - Test with curl/Postman
   - Test in browser

3. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add feature description"
   ```

4. **Push & Create PR**
   ```bash
   git push origin feature/feature-name
   ```

---

## 📚 Key Files Location

| File | Purpose | Location |
|------|---------|----------|
| Application Config | Spring Boot properties | `backend/src/main/resources/application-dev.properties` |
| Security Config | JWT & CORS setup | `backend/src/main/java/.../config/SecurityConfig.java` |
| API Client | Axios configuration | `frontend/src/services/api.js` |
| Auth Context | Global auth state | `frontend/src/context/AuthContext.jsx` |
| App Routing | Page routing setup | `frontend/src/App.jsx` |
| Build Config | React build settings | `frontend/vite.config.js` |

---

## ⚡ Performance Tips

- Use `mvn -o` for offline compilation (cached dependencies)
- Use `npm run build` for frontend production build
- Enable database connection pooling in production
- Add Redis caching for frequently accessed data
- Implement pagination for large datasets

---

## 🆘 Quick Help

**Maven not found?**
→ Run `install-maven.bat` or add Maven to PATH

**Port 8080 in use?**
→ Change `server.port` in `application-dev.properties`

**Frontend can't reach backend?**
→ Check CORS in SecurityConfig, verify backend is running on 8080

**JWT token invalid?**
→ Token might have expired, login again to get new token

**Database errors?**
→ H2 uses in-memory storage, data resets on restart. Use PostgreSQL for persistence.

---

**Last Updated:** 2026-04-09
**Ready to Use:** Yes ✅
**Next Step:** Install Maven and start services
