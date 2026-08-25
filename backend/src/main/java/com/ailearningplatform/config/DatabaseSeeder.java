package com.ailearningplatform.config;

import com.ailearningplatform.entity.User;
import com.ailearningplatform.entity.Role;
import com.ailearningplatform.entity.Category;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.Lesson;
import com.ailearningplatform.entity.Quiz;
import com.ailearningplatform.entity.Question;
import com.ailearningplatform.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository,
                          CategoryRepository categoryRepository,
                          CourseRepository courseRepository,
                          ModuleRepository moduleRepository,
                          LessonRepository lessonRepository,
                          QuizRepository quizRepository,
                          QuestionRepository questionRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        seedUsers();
        seedCategories();
        seedCourses();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmail("admin@ailearning.com")) {
            User admin = User.builder()
                    .name("Platform Administrator")
                    .email("admin@ailearning.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
        }

        if (!userRepository.existsByEmail("instructor@ailearning.com")) {
            User instructor = User.builder()
                    .name("Dr. Sarah Jenkins")
                    .email("instructor@ailearning.com")
                    .password(passwordEncoder.encode("instructor123"))
                    .role(Role.INSTRUCTOR)
                    .enabled(true)
                    .build();
            userRepository.save(instructor);
        }

        if (!userRepository.existsByEmail("student@ailearning.com")) {
            User student = User.builder()
                    .name("Alex Johnson")
                    .email("student@ailearning.com")
                    .password(passwordEncoder.encode("student123"))
                    .role(Role.STUDENT)
                    .enabled(true)
                    .build();
            userRepository.save(student);
        }
    }

    private void seedCategories() {
        createCategoryIfAbsent("Computer Science", "Core computer science fundamentals, algorithms, and data structures");
        createCategoryIfAbsent("Web Development", "Modern full-stack web development with React, Node, and Spring Boot");
        createCategoryIfAbsent("Artificial Intelligence", "Machine learning, deep learning, NLP, and AI applications");
        createCategoryIfAbsent("Data Science", "Data analytics, visualization, Python, and statistical modeling");
    }

    private void createCategoryIfAbsent(String name, String description) {
        if (!categoryRepository.existsByName(name)) {
            Category category = Category.builder()
                    .name(name)
                    .description(description)
                    .build();
            categoryRepository.save(category);
        }
    }

    private void seedCourses() {
        if (courseRepository.count() > 0) {
            return;
        }

        User instructor = userRepository.findByEmail("instructor@ailearning.com").orElse(null);
        Category csCategory = categoryRepository.findByName("Computer Science").orElse(null);
        Category webCategory = categoryRepository.findByName("Web Development").orElse(null);

        if (instructor == null || csCategory == null || webCategory == null) {
            return;
        }

        // Course 1: Java Masterclass
        Course javaCourse = Course.builder()
                .title("Java Masterclass & Object-Oriented Design")
                .description("Master Java 21 fundamentals, Object-Oriented Design, Exception Handling, Collections, and Multithreading from scratch.")
                .thumbnail("https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80")
                .difficultyLevel("Beginner")
                .duration(240)
                .instructor(instructor)
                .category(csCategory)
                .published(true)
                .build();
        Course savedJavaCourse = courseRepository.save(javaCourse);

        // Module 1
        com.ailearningplatform.entity.Module javaMod1 = com.ailearningplatform.entity.Module.builder()
                .title("Introduction to Java & Syntax")
                .description("Getting started with Java JDK, variables, data types, and control structures.")
                .orderNumber(1)
                .course(savedJavaCourse)
                .build();
        com.ailearningplatform.entity.Module savedJavaMod1 = moduleRepository.save(javaMod1);

        Lesson javaLesson1 = Lesson.builder()
                .title("Java Basics & Environment Setup")
                .description("Learn how the Java Virtual Machine (JVM) works and set up your JDK development environment.")
                .content("Java is a high-level, class-based, object-oriented programming language designed to have as few implementation dependencies as possible.")
                .videoUrl("https://www.youtube.com/embed/eIrMbAQSU34")
                .pdfUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")
                .duration(20)
                .orderNumber(1)
                .module(savedJavaMod1)
                .build();
        lessonRepository.save(javaLesson1);

        Lesson javaLesson2 = Lesson.builder()
                .title("Control Flow & Conditionals")
                .description("Understand if-else statements, switch expressions, and loop constructs in Java.")
                .content("Control flow statement regulates the execution flow of code based on logical conditions.")
                .videoUrl("https://www.youtube.com/embed/eIrMbAQSU34")
                .duration(25)
                .orderNumber(2)
                .module(savedJavaMod1)
                .build();
        lessonRepository.save(javaLesson2);

        // Module 2
        com.ailearningplatform.entity.Module javaMod2 = com.ailearningplatform.entity.Module.builder()
                .title("Object-Oriented Programming (OOP)")
                .description("Master encapsulation, inheritance, polymorphism, and abstraction.")
                .orderNumber(2)
                .course(savedJavaCourse)
                .build();
        com.ailearningplatform.entity.Module savedJavaMod2 = moduleRepository.save(javaMod2);

        Lesson javaLesson3 = Lesson.builder()
                .title("Classes, Objects & Inheritance")
                .description("Learn how to model real-world domains using classes, constructors, and inheritance.")
                .content("Inheritance allows a child class to inherit state and behaviors from a parent class using the extends keyword.")
                .videoUrl("https://www.youtube.com/embed/eIrMbAQSU34")
                .duration(30)
                .orderNumber(1)
                .module(savedJavaMod2)
                .build();
        lessonRepository.save(javaLesson3);

        // Quiz for Java Course
        Quiz javaQuiz = Quiz.builder()
                .title("Java OOP & Fundamentals Quiz")
                .description("Test your knowledge of Java syntax, class structures, and OOP principles.")
                .course(savedJavaCourse)
                .module(savedJavaMod2)
                .difficulty("Beginner")
                .timeLimit(15)
                .build();
        Quiz savedJavaQuiz = quizRepository.save(javaQuiz);

        Question q1 = Question.builder()
                .quiz(savedJavaQuiz)
                .questionText("Which keyword is used to inherit a parent class in Java?")
                .optionA("extends")
                .optionB("implements")
                .optionC("inherits")
                .optionD("super")
                .correctAnswer("A")
                .explanation("The 'extends' keyword establishes an IS-A class inheritance hierarchy in Java.")
                .difficulty("Beginner")
                .build();
        questionRepository.save(q1);

        Question q2 = Question.builder()
                .quiz(savedJavaQuiz)
                .questionText("What is the main entry point method signature for a standalone Java application?")
                .optionA("public void main(String args)")
                .optionB("public static void main(String[] args)")
                .optionC("static void main(String[] args)")
                .optionD("public static int main(String[] args)")
                .correctAnswer("B")
                .explanation("The JVM looks specifically for public static void main(String[] args).")
                .difficulty("Beginner")
                .build();
        questionRepository.save(q2);

        // Course 2: Spring Boot & React
        Course webCourse = Course.builder()
                .title("Full Stack Web Development with Spring Boot & React")
                .description("Build production-ready microservice web applications with Spring Security, REST APIs, and React frontend.")
                .thumbnail("https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80")
                .difficultyLevel("Intermediate")
                .duration(300)
                .instructor(instructor)
                .category(webCategory)
                .published(true)
                .build();
        Course savedWebCourse = courseRepository.save(webCourse);

        com.ailearningplatform.entity.Module webMod1 = com.ailearningplatform.entity.Module.builder()
                .title("Spring Boot Architecture & REST APIs")
                .description("Designing RESTful controllers, DTOs, and Spring Dependency Injection.")
                .orderNumber(1)
                .course(savedWebCourse)
                .build();
        com.ailearningplatform.entity.Module savedWebMod1 = moduleRepository.save(webMod1);

        Lesson webLesson1 = Lesson.builder()
                .title("Building RESTful Endpoints with Spring MVC")
                .description("Learn @RestController, HTTP mappings, request body validation, and ResponseEntity DTO wrappers.")
                .content("RESTful services communicate statelessly using standard HTTP verbs (GET, POST, PUT, DELETE).")
                .videoUrl("https://www.youtube.com/embed/eIrMbAQSU34")
                .duration(40)
                .orderNumber(1)
                .module(savedWebMod1)
                .build();
        lessonRepository.save(webLesson1);
    }
}
