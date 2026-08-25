# AI Learning Platform - Setup & Deployment Guide

## Project Overview

**Architecture:**
- Frontend: React 19.2.8 + Vite 8.2.0 (Port 5173)
- Backend: Spring Boot 3.3.5 + Java 21 (Port 8080)
- AI Service: FastAPI + Python (Port 8000)
- Database: PostgreSQL (Dev: H2 in-memory)

## Prerequisites

- Java 21+ (Installed: `C:\Program Files\Java\jdk-25.0.2`)
- Node.js + npm 10+ (for React)
- Maven 3.8+ (Need to install - not currently in PATH)
- PostgreSQL 12+ (optional - H2 included for development)

## Installation & Setup

### 1. Install Maven

Maven is required to compile and run the Spring Boot backend.

**Option A: Download Maven Manually**
1. Download Maven 3.8.1+ from https://maven.apache.org/download.cgi
2. Extract to `C:\apache-maven-3.8.1` (or your preferred location)
3. Add to System PATH:
   - Open "Edit environment variables for your account"
   - Add `C:\apache-maven-3.8.1\bin` to PATH
4. Verify: `mvn -version`

**Option B: Use Windows Package Manager (Winget)**
```powershell
winget install Apache.Maven
```

**Option C: Use Chocolatey**
```powershell
choco install maven
```

### 2. Frontend Setup

```bash
cd "c:\Users\ADMIN\Desktop\Ai Learning platform\frontend"
npm install
npm run dev
```

Frontend will be available at: **http://localhost:5173**

### 3. Backend Setup

```bash
cd "c:\Users\ADMIN\Desktop\Ai Learning platform\backend"
mvn clean install
mvn spring-boot:run
```

Backend API will be available at: **http://localhost:8080/api**

### 4. AI Service Setup

```bash
cd "c:\Users\ADMIN\Desktop\Ai Learning platform\ai-service"
pip install -r requirements.txt
python main.py
```

AI Service will be available at: **http://localhost:8000**

---

## Configuration

### Backend (Spring Boot)

**File:** `backend/src/main/resources/application-dev.properties`

**Default Configuration (H2 in-memory):**
```properties
spring.datasource.url=jdbc:h2:mem:ailearningdb
spring.datasource.driverClassName=org.h2.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
```

**To Use PostgreSQL:**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ai_learning_db
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.datasource.driverClassName=org.postgresql.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
```

### Frontend (React)

**API Base URL:** `src/services/api.js`

Change if backend is on different host/port:
```javascript
const API_URL = 'http://localhost:8080/api'; // Change this if needed
```

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/change-password` - Change password

### Courses
- `GET /api/courses/published` - List published courses (student view)
- `GET /api/courses/{id}` - Get course details
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/{id}` - Update course
- `DELETE /api/courses/{id}` - Delete course
- `POST /api/courses/{id}/publish` - Publish course
- `GET /api/courses/search?query=...` - Search courses
- `GET /api/courses/category/{categoryId}` - Filter by category

### Modules
- `GET /api/modules/courses/{courseId}` - Get course modules
- `POST /api/modules/courses/{courseId}` - Create module
- `PUT /api/modules/{id}` - Update module
- `DELETE /api/modules/{id}` - Delete module

### Lessons
- `GET /api/lessons/modules/{moduleId}` - Get module lessons
- `POST /api/lessons/modules/{moduleId}` - Create lesson
- `PUT /api/lessons/{id}` - Update lesson
- `DELETE /api/lessons/{id}` - Delete lesson

### Quizzes
- `GET /api/quizzes/courses/{courseId}` - Get course quizzes
- `GET /api/quizzes/modules/{moduleId}` - Get module quizzes
- `POST /api/quizzes` - Create quiz
- `PUT /api/quizzes/{id}` - Update quiz
- `DELETE /api/quizzes/{id}` - Delete quiz

### Questions
- `GET /api/questions/quizzes/{quizId}` - Get quiz questions
- `POST /api/questions` - Create question
- `PUT /api/questions/{id}` - Update question
- `DELETE /api/questions/{id}` - Delete question

### Quiz Attempts
- `POST /api/quiz-attempts/start/{quizId}` - Start quiz attempt
- `POST /api/quiz-attempts/{attemptId}/submit` - Submit quiz
- `GET /api/quiz-attempts/{attemptId}` - Get attempt details
- `GET /api/quiz-attempts/quizzes/{quizId}` - Get student's attempts for quiz

### Enrollment
- `POST /api/enrollments/courses/{courseId}` - Enroll in course
- `DELETE /api/enrollments/{enrollmentId}` - Unenroll from course
- `GET /api/enrollments/students/{studentId}` - Get student's enrollments

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/{id}` - Get category details
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

---

## Testing the Application

### 1. Test User Registration
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!",
    "role": "STUDENT"
  }'
```

### 2. Test User Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123!"
  }'
```

Response includes JWT token - copy it for authenticated requests.

### 3. Test Protected Endpoint (with JWT)
```bash
curl -X GET http://localhost:8080/api/courses/published \
  -H "Authorization: Bearer <your_jwt_token>"
```

---

## Database Schema

17 entities with relationships:
- **User** - Platform users (Students, Instructors, Admins)
- **Role** - Enum (STUDENT, INSTRUCTOR, ADMIN)
- **Course** - Courses created by instructors
- **Module** - Groups lessons within courses
- **Lesson** - Individual learning units
- **Enrollment** - Student registration in courses
- **LessonProgress** - Lesson completion tracking
- **Quiz** - Course/module assessments
- **Question** - MCQ questions
- **QuizAttempt** - Quiz submissions by students
- **QuizAnswer** - Individual question answers
- **Category** - Course categorization
- **Certificate** - Achievement certificates
- **LearningPath** - Personalized learning sequences
- **LearningPathItem** - Items in learning paths
- **AIChatHistory** - AI tutor conversation logs
- **AIRecommendation** - AI-generated recommendations

All entities have audit fields: `createdAt`, `updatedAt`

---

## Security Notes

**Current Status:** Development/Testing Phase
- CORS enabled for all origins (Port 5173, 8000)
- JWT token-based authentication
- Role-based access control (RBAC)
- Password hashing with BCrypt

**For Production:**
1. Restrict CORS origins to specific domains
2. Enable HTTPS only
3. Add rate limiting on authentication endpoints
4. Implement refresh token rotation
5. Add database encryption
6. Configure proper secret key management
7. Enable SQL injection protection
8. Add API versioning

---

## Troubleshooting

### Maven Not Found
Install Maven following the guide above or use IDEs with built-in Maven.

### Port Already in Use
```bash
# Find process using port 8080
netstat -ano | findstr :8080

# Kill process
taskkill /PID <PID> /F

# Or use different port in application.properties
server.port=8081
```

### Frontend Can't Connect to Backend
- Verify backend is running on http://localhost:8080
- Check CORS configuration in SecurityConfig.java
- Check browser console for CORS errors
- Verify JWT token is being sent in Authorization header

### Database Connection Issues
- For H2 in-memory: Should work out of the box
- For PostgreSQL: Ensure PostgreSQL server is running and credentials are correct
- Check application logs for detailed error messages

---

## Next Steps

1. ✅ **Backend Implementation** - 40% complete (core services done, needs controllers)
2. ✅ **Frontend Setup** - 20% complete (structure ready, pages in progress)
3. ⏳ **AI Service Integration** - 5% complete (basic health endpoint)
4. ⏳ **Sample Data & Testing** - Not started
5. ⏳ **Admin Dashboard** - Not started
6. ⏳ **Production Deployment** - Not started

---

## Support & Documentation

- Spring Boot Docs: https://spring.io/projects/spring-boot
- React Docs: https://react.dev
- Vite Docs: https://vitejs.dev
- FastAPI Docs: https://fastapi.tiangolo.com
