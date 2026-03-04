/************************************************
 * INITIAL DATABASE SETUP (localStorage)
 ************************************************/
if (!localStorage.getItem("users")) {
  localStorage.setItem("users", JSON.stringify([]));
}

if (!localStorage.getItem("courses")) {
  localStorage.setItem("courses", JSON.stringify([
    {
      id: 1,
      title: "Full Stack Web Development",
      description: "Build modern websites using HTML, CSS, JavaScript and backend basics.",
      price: 4999,
      image: "download.jpg"
    },
    {
      id: 2,
      title: "Java & DSA Mastery",
      description: "Master Data Structures & Algorithms for coding interviews.",
      price: 3999,
      image: "Java-DSA-Mastery.webp"
    },
    {
      id: 3,
      title: "UI / UX Design with Figma",
      description: "Learn modern UI/UX design with real-world projects.",
      price: 2999,
      image: "images.jpg"
    }
  ]));
}

if (!localStorage.getItem("enrollments")) {
  localStorage.setItem("enrollments", JSON.stringify([]));
}

/************************************************
 * HELPERS
 ************************************************/
function getUser() {
  return JSON.parse(localStorage.getItem("loggedInUser"));
}

/************************************************
 * REGISTER
 ************************************************/
function register() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    alert("All fields are required!");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users"));

  if (users.some(u => u.email === email)) {
    alert("User already exists!");
    return;
  }

  users.push({ id: Date.now(), name, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Registration successful!");
  window.location.href = "login.html";
}

/************************************************
 * LOGIN
 ************************************************/
function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  const users = JSON.parse(localStorage.getItem("users"));
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    alert("Invalid email or password!");
    return;
  }

  localStorage.setItem("loggedInUser", JSON.stringify(user));
  window.location.href = "dashboard.html";
}

/************************************************
 * LOGOUT
 ************************************************/
function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "login.html";
}

/************************************************
 * PAGE PROTECTION
 ************************************************/
function protectPage() {
  if (!getUser()) {
    window.location.href = "login.html";
  }
}

/************************************************
 * NAVBAR LOGIN / PROFILE
 ************************************************/
function updateNavbar() {
  const nav = document.getElementById("navAuthBtn");
  if (!nav) return;

  const user = getUser();

  if (!user) {
    nav.innerHTML = `
      <a href="login.html"
        class="bg-yellow-400 text-black px-5 py-2 rounded-full font-semibold">
        Login
      </a>`;
    return;
  }

  const initial = user.name.charAt(0).toUpperCase();

  nav.innerHTML = `
    <div class="relative">
      <button id="profileBtn"
        class="w-10 h-10 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center">
        ${initial}
      </button>

      <div id="profileMenu"
        class="absolute right-0 mt-3 w-44 bg-white text-black rounded-xl shadow-xl hidden z-50">
        <a href="dashboard.html" class="block px-4 py-3 hover:bg-gray-100 text-sm">Dashboard</a>
        <button id="logoutBtn" class="w-full text-left px-4 py-3 hover:bg-gray-100 text-sm">Logout</button>
      </div>
    </div>
  `;

  const profileBtn = document.getElementById("profileBtn");
  const profileMenu = document.getElementById("profileMenu");
  const logoutBtn = document.getElementById("logoutBtn");

  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle("hidden");
  });

  logoutBtn.addEventListener("click", logout);

  document.addEventListener("click", (e) => {
    if (!profileMenu.contains(e.target) && !profileBtn.contains(e.target)) {
      profileMenu.classList.add("hidden");
    }
  });
}

/************************************************
 * MOBILE MENU TOGGLE
 ************************************************/
function initMobileMenu() {
  const toggleBtn = document.getElementById("mobileToggleBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    mobileMenu.classList.toggle("hidden");

    const open = !mobileMenu.classList.contains("hidden");
    toggleBtn.textContent = open ? "✕" : "☰";
  });

  document.addEventListener("click", function (e) {
    if (!mobileMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      mobileMenu.classList.add("hidden");
      toggleBtn.textContent = "☰";
    }
  });
}

/************************************************
 * LOAD COURSES
 ************************************************/
function loadCourses() {
  const container = document.getElementById("courseContainer");
  if (!container) return;

  const courses = JSON.parse(localStorage.getItem("courses"));
  const user = getUser();
  const enrollments = JSON.parse(localStorage.getItem("enrollments"));

  container.innerHTML = "";

  courses.forEach(course => {
    const enrolled = user && enrollments.some(e => e.userId === user.id && e.courseId === course.id);

    container.innerHTML += `
      <div class="bg-white text-black rounded-3xl p-6 shadow-xl">
        <div class="h-40 rounded-2xl overflow-hidden mb-4">
          <img src="${course.image}" class="w-full h-full object-cover">
        </div>
        <h3 class="font-semibold text-lg">${course.title}</h3>
        <p class="text-sm text-gray-600 mt-2">${course.description}</p>
        <div class="flex justify-between items-center mt-6">
          <p class="font-bold text-purple-600">₹${course.price}</p>
          ${enrolled
            ? `<span class="text-green-600 font-semibold">Enrolled</span>`
            : `<button onclick="enroll(${course.id})"
                class="bg-purple-600 text-white px-4 py-2 rounded-full text-sm">Enroll</button>`}
        </div>
      </div>`;
  });
}

/************************************************
 * ENROLL
 ************************************************/
function enroll(courseId) {
  const user = getUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const enrollments = JSON.parse(localStorage.getItem("enrollments"));
  if (enrollments.some(e => e.userId === user.id && e.courseId === courseId)) {
    alert("Already enrolled!");
    return;
  }

  enrollments.push({ userId: user.id, courseId });
  localStorage.setItem("enrollments", JSON.stringify(enrollments));

  alert("Enrolled successfully!");
  loadCourses();
}

/************************************************
 * DASHBOARD COURSES
 ************************************************/
function loadMyCourses() {
  const container = document.getElementById("myCourses");
  if (!container) return;

  const user = getUser();
  const enrollments = JSON.parse(localStorage.getItem("enrollments"));
  const courses = JSON.parse(localStorage.getItem("courses"));

  const myCourses = enrollments.filter(e => e.userId === user.id);

  if (myCourses.length === 0) {
    container.innerHTML = `<p class="text-gray-300">No enrolled courses yet.</p>`;
    return;
  }

  container.innerHTML = "";

  myCourses.forEach(e => {
    const c = courses.find(x => x.id === e.courseId);

    container.innerHTML += `
      <div class="bg-white text-black rounded-3xl p-6 shadow-xl">
        <img src="${c.image}" class="h-32 w-full object-cover rounded-xl mb-4">
        <h4 class="font-semibold">${c.title}</h4>

        <button onclick="startCourse(${c.id})"
          class="mt-4 bg-purple-600 text-white px-4 py-2 rounded-full">
          Continue Learning
        </button>
      </div>`;
  });
}

/************************************************
 * COURSE LESSON DATA
 ************************************************/
const courseLessons = {
  1: [
    { title: "HTML Basics", video: "https://www.youtube.com/embed/pQN-pnXPaVg" },
    { title: "CSS Styling", video: "https://www.youtube.com/embed/1Rs2ND1ryYc" },
    { title: "JavaScript Intro", video: "https://www.youtube.com/embed/W6NZfCO5SIk" }
  ],
  2: [
    { title: "Java Basics", video: "https://www.youtube.com/embed/grEKMHGYyns" },
    { title: "Arrays & Loops", video: "https://www.youtube.com/embed/GoXwIVyNvX0" },
    { title: "DSA Concepts", video: "https://www.youtube.com/embed/8hly31xKli0" }
  ],
  3: [
    { title: "UI Principles", video: "https://www.youtube.com/embed/3YH8N0oB3pE" },
    { title: "UX Research", video: "https://www.youtube.com/embed/Ovj4hFxko7c" },
    { title: "Figma Basics", video: "https://www.youtube.com/embed/FTFaQWZBqQ8" }
  ]
};

/************************************************
 * OPEN LEARNING PAGE
 ************************************************/
function startCourse(courseId) {
  localStorage.setItem("currentCourse", courseId);
  window.location.href = "learn.html";
}

/************************************************
 * LOAD LESSONS ON LEARN PAGE
 ************************************************/
function loadLessons() {
  const list = document.getElementById("lessonList");
  const frame = document.getElementById("videoFrame");

  if (!list || !frame) return;

  const courseId = localStorage.getItem("currentCourse");
  const lessons = courseLessons[courseId] || [];

  let completed = JSON.parse(localStorage.getItem("progress_" + courseId)) || [];

  list.innerHTML = "";

  lessons.forEach((lesson, index) => {
    const done = completed.includes(index);

    list.innerHTML += `
      <div class="flex justify-between items-center p-3 rounded-lg 
                  ${done ? 'bg-green-100' : 'bg-gray-100'}">
        <span onclick="playLesson(${index})"
          class="cursor-pointer flex-1">${lesson.title}</span>

        <button onclick="toggleLesson(${index})"
          class="ml-3 text-lg">
          ${done ? "✔" : "⬜"}
        </button>
      </div>`;
  });

  updateProgress(courseId, lessons.length);
}
function toggleLesson(index) {
  const courseId = localStorage.getItem("currentCourse");
  const totalLessons = courseLessons[courseId].length;
  let completed = JSON.parse(localStorage.getItem("progress_" + courseId)) || [];

  if (completed.includes(index)) {
    // ❌ UNMARK LESSON
    completed = completed.filter(i => i !== index);
  } else {
    // ✅ MARK LESSON
    completed.push(index);
  }

  localStorage.setItem("progress_" + courseId, JSON.stringify(completed));

  // ⭐ IMPORTANT: update progress BEFORE reloading UI
  updateProgress(courseId, totalLessons);
  loadLessons();
}




/************************************************
 * PLAY LESSON
 ************************************************/
function playLesson(index) {
  const courseId = localStorage.getItem("currentCourse");
  const lessons = courseLessons[courseId];
  const frame = document.getElementById("videoFrame");

  frame.src = lessons[index].video;

  let completed = JSON.parse(localStorage.getItem("progress_" + courseId)) || [];

  // Only add if not already completed
  if (!completed.includes(index)) {
    completed.push(index);
    localStorage.setItem("progress_" + courseId, JSON.stringify(completed));
  }

  updateProgress(courseId, lessons.length);
  loadLessons();
}


/************************************************
 * UPDATE PROGRESS BAR
 ************************************************/
function updateProgress(courseId, totalLessons) {
  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");
  const certBtn = document.getElementById("certBtn");

  if (!progressBar) return;

  const completed = JSON.parse(localStorage.getItem("progress_" + courseId)) || [];
  const percent = Math.round((completed.length / totalLessons) * 100);

  progressBar.style.width = percent + "%";
  progressBar.innerText = percent + "%";
  if(progressText) progressText.innerText = percent + "%";

  // 🎖 Show certificate button if 100%
  if (certBtn) {
    certBtn.classList.toggle("hidden", percent < 100);
  }
}

/************************************************
 * CERTIFICATE GENERATION
 ************************************************/
function generateCertificate() {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const courseId = localStorage.getItem("currentCourse");
  const courses = JSON.parse(localStorage.getItem("courses")) || [];
  const course = courses.find(c => c.id == courseId) || { title: "Professional Course" };

  const date = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', month: 'long', day: 'numeric' 
  });

  const certWindow = window.open('', '_blank');
  certWindow.document.write(`
    <html>
    <head>
      <title>Certificate - ${user.name}</title>
      <link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;700&family=Great+Vibes&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #333;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
        }
        .cert-canvas {
          width: 1000px;
          height: 700px;
          background: #fff;
          padding: 30px;
          position: relative;
          border: 2px solid #d4af37;
        }
        .cert-inner {
          border: 10px solid #160B33;
          height: 100%;
          width: 100%;
          padding: 60px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
        }
        /* Background Watermark */
        .cert-inner::after {
          content: "CODE GUIDE";
          position: absolute;
          font-size: 100px;
          color: rgba(0,0,0,0.03);
          top: 50%; left: 50%;
          transform: translate(-50%, -50%) rotate(-30deg);
          z-index: 0;
          pointer-events: none;
        }

        .header-top {
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 42px;
          color: #160B33;
          letter-spacing: 10px;
          margin-bottom: 5px;
        }
        .header-bottom {
          font-family: 'Montserrat', sans-serif;
          font-size: 14px;
          color: #d4af37;
          letter-spacing: 4px;
          font-weight: 700;
          margin-bottom: 40px;
        }
        .text-italic {
          font-family: 'Libre Baskerville', serif;
          font-style: italic;
          font-size: 20px;
          color: #555;
          margin-bottom: 25px;
        }
        .student-name {
          font-family: 'Libre Baskerville', serif;
          font-size: 54px;
          font-weight: 700;
          color: #6D28D9;
          margin-bottom: 10px;
        }
        .name-underline {
          width: 400px;
          height: 2px;
          background: linear-gradient(to right, transparent, #d4af37, transparent);
          margin-bottom: 30px;
        }
        .course-desc {
          font-family: 'Montserrat', sans-serif;
          font-size: 18px;
          color: #444;
          line-height: 1.8;
          max-width: 700px;
        }
        .course-name {
          font-weight: 700;
          color: #160B33;
          display: block;
          font-size: 24px;
          margin-top: 10px;
        }

        /* Footer Alignment Fix */
        .footer-section {
          margin-top: auto;
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding-bottom: 20px;
          position: relative;
          z-index: 1;
        }
        .sig-container {
          width: 250px;
        }
        .sig-name {
          font-family: 'Great Vibes', cursive;
          font-size: 32px;
          color: #160B33;
          margin-bottom: -5px;
        }
        .sig-line {
          border-top: 1px solid #999;
          padding-top: 8px;
          font-family: 'Montserrat', sans-serif;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          color: #777;
        }
        
        /* Centered Seal Fix */
        .seal-wrapper {
          position: absolute;
          left: 50%;
          bottom: 10px;
          transform: translateX(-50%);
        }
        .gold-seal {
          width: 110px;
          height: 110px;
          background: #d4af37;
          border-radius: 50%;
          border: 4px double #fff;
          box-shadow: 0 0 0 5px #d4af37;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 11px;
          text-align: center;
          transform: rotate(-10deg);
        }

        @media print {
          body { background: #fff; }
          .cert-canvas { border: none; box-shadow: none; }
          -webkit-print-color-adjust: exact;
        }
      </style>
    </head>
    <body>
      <div class="cert-canvas">
        <div class="cert-inner">
          <div class="header-top">CERTIFICATE</div>
          <div class="header-bottom">OF COMPLETION</div>
          
          <div class="text-italic">This acknowledgment is awarded to</div>
          
          <div class="student-name">${user.name}</div>
          <div class="name-underline"></div>
          
          <div class="course-desc">
            For successfully fulfilling the academic requirements of the professional certification in
            <span class="course-name">"${course.title}"</span>
          </div>
          
          <div class="footer-section">
            <div class="sig-container">
              <div class="sig-name">Deva</div>
              <div class="sig-line">Lead Instructor</div>
            </div>

            <div class="sig-container">
              <div class="sig-name" style="font-family: 'Libre Baskerville', serif; font-size: 18px; padding-bottom:10px;">${date}</div>
              <div class="sig-line">Date of Issuance</div>
            </div>
          </div>

          <div class="seal-wrapper">
            <div class="gold-seal">
              CODE GUIDE<br>OFFICIAL<br>GRADUATE
            </div>
          </div>

        </div>
      </div>
      <script>
        window.onload = function() {
          setTimeout(() => { window.print(); }, 800);
        }
      <\/script>
    </body>
    </html>
  `);
}
/************************************************
 * 💳 UPI QR PAYMENT
 ************************************************/
function buyPlan(plan) {

  const user = getUser();
  if (!user) {
    alert("Please login first");
    window.location.href = "login.html";
    return;
  }

  let planName = "";
  let amount = "";

  if (plan === "pro") {
    planName = "Pro Plan";
    amount = "₹3,999";
  }

  if (plan === "premium") {
    planName = "Premium Plan";
    amount = "₹7,999";
  }

  // Create popup
  const popup = document.createElement("div");
  popup.innerHTML = `
    <div style="
      position:fixed; inset:0; background:rgba(0,0,0,0.7);
      display:flex; justify-content:center; align-items:center;
      z-index:9999;">
      
      <div style="
        background:white; padding:25px; border-radius:15px;
        text-align:center; width:320px; font-family:sans-serif;">
        
        <h2 style="color:#6D28D9; margin-bottom:10px;">Pay ${amount}</h2>
        <p style="margin-bottom:15px;">Scan QR to purchase <b>${planName}</b></p>

        <img src="WhatsApp Image 2026-01-28 at 8.33.37 PM.jpeg" style="width:220px; margin-bottom:15px;" />

        <button id="paidBtn" style="
          background:#16a34a; color:white; border:none;
          padding:10px 15px; border-radius:8px; margin-right:10px;">
          I Have Paid
        </button>

        <button id="closePay" style="
          background:#ef4444; color:white; border:none;
          padding:10px 15px; border-radius:8px;">
          Cancel
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);

  // When user confirms payment
  document.getElementById("paidBtn").onclick = function () {
    localStorage.setItem("userPlan_" + user.id, plan);
    alert("Payment marked successful! 🎉 Plan Activated.");
    document.body.removeChild(popup);
    window.location.href = "dashboard.html";
  };

  // Cancel
  document.getElementById("closePay").onclick = function () {
    document.body.removeChild(popup);
  };
}
/************************************************
 * PRICING – QR PAYMENT LOGIC
 ************************************************/
let selectedPlan = null;

function buyPlan(plan) {
  selectedPlan = plan;

  const planText = document.getElementById("planText");
  const modal = document.getElementById("paymentModal");

  if (!modal || !planText) return;

  if (plan === "pro") {
    planText.innerText = "Pro Plan – ₹3,999";
  } else if (plan === "premium") {
    planText.innerText = "Premium Plan – ₹7,999";
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closePayment() {
  const modal = document.getElementById("paymentModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function confirmPayment() {
  const user = getUser();

  if (!user) {
    alert("Please login first");
    return;
  }

  // 🔐 Save plan to user profile
  user.plan = selectedPlan;
  localStorage.setItem("loggedInUser", JSON.stringify(user));

  alert("Payment successful! Plan activated 🎉");

  closePayment();
}

/************************************************
 * 🧠 QUIZ DATA (PER COURSE)
 ************************************************/
/************************************************
 * 🧠 QUIZ DATA (PER COURSE)
 ************************************************/
/************************************************
 * 🧠 QUIZ DATA (5 QUESTIONS EACH)
 ************************************************/
const courseQuizzes = {

  /* ===============================
     1️⃣ FULL STACK WEB DEVELOPMENT
     =============================== */
  1: [
    {
      q: "What does HTML stand for?",
      options: [
        "Hyper Text Markup Language",
        "High Text Machine Language",
        "Hyperlinks and Text Markup",
        "Home Tool Markup Language"
      ],
      answer: 0
    },
    {
      q: "Which tag is used to write JavaScript in HTML?",
      options: ["<js>", "<javascript>", "<script>", "<code>"],
      answer: 2
    },
    {
      q: "Which CSS property controls text size?",
      options: ["font-style", "text-size", "font-size", "size"],
      answer: 2
    },
    {
      q: "Which HTML tag is used to create a hyperlink?",
      options: ["<a>", "<link>", "<href>", "<url>"],
      answer: 0
    },
    {
      q: "Which language runs in the browser?",
      options: ["Java", "Python", "C++", "JavaScript"],
      answer: 3
    }
  ],

  /* ===============================
     2️⃣ JAVA & DSA
     =============================== */
  2: [
    {
      q: "Which keyword is used to create an object in Java?",
      options: ["class", "object", "new", "create"],
      answer: 2
    },
    {
      q: "Which data structure follows FIFO?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      answer: 1
    },
    {
      q: "Which is NOT a primitive data type in Java?",
      options: ["int", "double", "boolean", "String"],
      answer: 3
    },
    {
      q: "Which sorting algorithm has the best average case?",
      options: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Quick Sort"],
      answer: 3
    },
    {
      q: "Which data structure is used in recursion?",
      options: ["Queue", "Array", "Stack", "Linked List"],
      answer: 2
    }
  ],

  /* ===============================
     3️⃣ UI / UX DESIGN
     =============================== */
  3: [
    {
      q: "What does UX stand for?",
      options: [
        "User Experience",
        "User Extension",
        "Unified Experience",
        "User Example"
      ],
      answer: 0
    },
    {
      q: "Which tool is commonly used for UI design?",
      options: ["VS Code", "Figma", "GitHub", "Chrome"],
      answer: 1
    },
    {
      q: "What is a wireframe?",
      options: [
        "Final UI design",
        "Backend logic",
        "Basic layout structure",
        "Database model"
      ],
      answer: 2
    },
    {
      q: "Which improves text readability?",
      options: [
        "Low contrast colors",
        "High contrast colors",
        "Same text & background",
        "Random colors"
      ],
      answer: 1
    },
    {
      q: "Which UX principle focuses on simplicity?",
      options: ["Hierarchy", "Minimalism", "Animation", "Shadow"],
      answer: 1
    }
  ]
};


/************************************************
 * LOAD QUIZ
 ************************************************/
function loadQuiz() {
  const quizBox = document.getElementById("quizBox");
  if (!quizBox) return;

  const courseId = localStorage.getItem("currentCourse");
  const quiz = courseQuizzes[courseId] || [];

  if (quiz.length === 0) {
    quizBox.innerHTML = "<p>No quiz available for this course.</p>";
    return;
  }

  quizBox.innerHTML = "";

  quiz.forEach((item, qIndex) => {
    quizBox.innerHTML += `
      <div class="mb-5">
        <p class="font-semibold mb-2">${qIndex + 1}. ${item.q}</p>
        ${item.options.map((opt, i) => `
          <label class="block">
            <input type="radio" name="q${qIndex}" value="${i}" class="mr-2">
            ${opt}
          </label>
        `).join("")}
      </div>
    `;
  });

  document.getElementById("submitQuizBtn").classList.remove("hidden");
}

/************************************************
 * SUBMIT QUIZ + SCORE
 ************************************************/
function submitQuiz() {
  const courseId = localStorage.getItem("currentCourse");
  const quiz = courseQuizzes[courseId];
  let score = 0;

  quiz.forEach((q, index) => {
    const selected = document.querySelector(`input[name="q${index}"]:checked`);
    if (selected && parseInt(selected.value) === q.answer) {
      score++;
    }
  });

  const total = quiz.length;
  const percent = Math.round((score / total) * 100);

  document.getElementById("quizResult").innerHTML =
    `✅ Score: ${score} / ${total} (${percent}%)`;

  // 🔐 Save score (optional but powerful)
  localStorage.setItem(
    "quizScore_" + courseId,
    JSON.stringify({ score, total, percent })
  );
}

