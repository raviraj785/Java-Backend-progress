# ☕ Java Backend Learning Log (`raviraj/java-backend`)

A personal, public learning tracker and daily study journal built to document my journey from **Core Java** to **Spring Boot, Microservices, AI, and DevOps**. 

Hand-built with vanilla **HTML, CSS, and JavaScript**—no frameworks, no external databases, and no login required. All progress is saved locally in the browser with JSON export/import backup support.

---

## ✨ Key Features

- **📊 Real-Time Progress Dashboard:** Automatically calculates overall completion percentage, topics finished, remaining topics, total hours logged, and consecutive study day streaks.
- **🗺️ Structured 11-Phase Roadmap:** Interactive checklist mapped with course video timestamps across 11 core backend engineering modules.
- **🔍 Search & Status Filters:** Quickly search topics by keyword or timestamp, and filter by **All**, **Pending**, or **Done**.
- **🟩 35-Day Activity Heatmap:** Visualizes daily study intensity over the last 5 weeks based on logged minutes.
- **📓 Daily Study Journal:** Log daily study sessions with date, duration (minutes), topics covered, and personal revision notes.
- **💾 Local Storage & JSON Backup:** Data persists automatically via browser `localStorage` (`devtrack-java-backend-v2`), with one-click **Export** and **Import** backup options.
- **🌗 Dark / Light Mode:** Built-in theme toggle that respects system color preferences and saves user selection.

---

## 📚 Learning Roadmap Overview

1. **Core Java Fundamentals** (`00:00:00 – 04:00:00`) — JDK/JRE/JVM, Data Types, Loops, Methods, Stack & Heap, Arrays
2. **Advanced Arrays, Strings & OOP** (`04:00:00 – 06:00:00`) — Strings, StringBuilder, Static, Encapsulation, Constructors
3. **Inheritance, Polymorphism & Abstraction** (`06:00:00 – 08:00:00`) — Inheritance, Dynamic Method Dispatch, Abstract & Inner Classes
4. **Interfaces, Enums, Lambda & Exception Handling** (`08:00:00 – 10:00:00`) — Functional Interfaces, Lambdas, Custom Exceptions, I/O
5. **Multithreading, Collections & Streams** (`10:00:00 – 13:30:00`) — Threads, Race Conditions, List/Set/Map, Stream API, Optional
6. **Build Tools & Testing** (`13:30:00 – 16:15:00`) — Maven, `pom.xml`, Build Lifecycle, Gradle, JUnit
7. **Version Control & DSA** (`19:00:00 – 24:44:37`) — Git, Time Complexity, Searching, Sorting, LinkedList, Stack
8. **Databases & Web Development** (`26:12:28 – 34:53:11`) — JDBC, Servlets & JSP, REST APIs, Hibernate
9. **Spring Ecosystem** (`35:44:49 – 46:03:03`) — Spring Framework, Spring REST, Spring Data JPA, Spring Security, JWT, OAuth2, MongoDB
10. **AI & Microservices** (`51:00:41 – 52:08:08`) — Spring AI, DeepSeek + Ollama, Microservices Architecture
11. **DevOps & Cloud** (`47:18:23 – 60:13:33`) — Docker, Cloud Deployment, Kafka, Linux, Ansible, Jenkins, Terraform

---

## 🛠️ Tech Stack

- **Structure:** Semantic HTML5
- **Styling:** Custom CSS3 (CSS Variables, Responsive Grid/Flexbox, Smooth Reveal Animations)
- **Logic & State:** Vanilla JavaScript (ES6+, `localStorage` API, `IntersectionObserver`)
- **Typography:** Fraunces, Inter, IBM Plex Mono, and Caveat (via Google Fonts)

---

## 📂 Project Structure

```text
Java-Backend-progress/
├── index.html          # Main layout, hero stats, heatmap, roadmap & journal UI
├── styles.css          # Styling, dark/light themes, responsive design
├── app.js              # State management, streak logic, filtering & backup handlers
├── assets/
│   └── roadmap.js      # Structured roadmap dataset with video timestamps
└── README.md           # Project documentation
