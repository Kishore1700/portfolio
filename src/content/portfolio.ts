export const profile = {
  name: "Kishore P M",
  short: "Kishore",
  role: "Full-stack developer",
  location: "Salem, Tamil Nadu",
  email: "kishorekishorei170@gmail.com",
  github: "https://github.com/Kishore1700",
  resume: "/Kishore_Resume.pdf",
  intro:
    "MCA candidate at Sona College of Technology. I build backend services, data pipelines and responsive interfaces from first principles, and I like making complex systems easy to see.",
};

export const skillOrbit = [
  "Python", "Java", "TypeScript", "Next.js", "Svelte 5", "WebGL",
  "PostgreSQL", "Supabase", "MySQL", "PyTorch", "OpenCV", "LLaMA 3.2",
];

export const skillGroups = [
  { title: "Languages", items: ["Python", "Java", "TypeScript", "JavaScript", "PHP"] },
  { title: "Frontend and 3D", items: ["Next.js", "Svelte 5", "WebGL", "Three.js", "Tailwind CSS"] },
  { title: "Data", items: ["PostgreSQL", "Supabase RLS", "MySQL", "REST APIs"] },
  { title: "AI and vision", items: ["PyTorch", "OpenCV", "Groq LLaMA 3.2", "ESRGAN"] },
  { title: "Security", items: ["Secret scanning", "Zod", "Playwright", "JWT auth"] },
  { title: "Tooling", items: ["Git and GitHub", "Vite", "jsPDF", "Docker", "Apache"] },
];

export const layers = [
  { id: "L1", name: "Vendor engine", title: "Supplier verification and automated ingestion", desc: "Vendor catalogue ingestion, GST credentialing, tax compliance checks and a multi-tenant supplier profile state machine.", tags: ["Supabase Auth", "GST heuristics", "Zod validation"] },
  { id: "L2", name: "Dynamic bidding", title: "Real-time RFQ reverse auction and scoring", desc: "Live quote ingestion and supplier ranking on unit economics, SLA reliability, delivery history and lead-time constraints.", tags: ["Chart.js", "Scoring algorithm", "WebSockets"] },
  { id: "L3", name: "Approval matrix", title: "Hierarchical multi-sig approval engine", desc: "Role-based purchase authorisation with spending thresholds, dual-party approvals and automatic routing.", tags: ["Role-based auth", "Multi-sig", "Threshold rules"] },
  { id: "L4", name: "Data persistence", title: "PostgreSQL with ACID transactional safety", desc: "Relational persistence with Row Level Security policies, foreign-key constraints and index tuning, free of race conditions.", tags: ["PostgreSQL 16", "Supabase RLS", "ACID"] },
  { id: "L5", name: "Audit telemetry", title: "Cryptographic action logging", desc: "Immutable, timestamped audit logs for every quotation change, requisition and procurement event, with fraud heuristics.", tags: ["Audit logging", "Hash integrity", "Telemetry"] },
  { id: "L6", name: "Invoicing", title: "Purchase order and invoice generation", desc: "A client- and server-side PDF pipeline using jsPDF that formats verified purchase orders with itemised tax breakdowns and sends them automatically.", tags: ["jsPDF", "Automated invoicing", "Tax calculations"] },
  { id: "L7", name: "Security perimeter", title: "Zero-trust perimeter and session security", desc: "JWT session authentication, encrypted cookies, parameterised queries against SQL injection and strict input parsing with Zod.", tags: ["JWT", "Zod schemas", "Zero trust"] },
];

export const projects = [
  {
    tier: "Cyber security",
    title: "SecureGuard",
    subtitle: "Sensitive data leakage detection",
    desc: "Unpacks codebase ZIP archives in the browser, scans for exposed API keys and secrets, filters false positives with Groq LLaMA 3.2 and maps threats in 3D with Three.js.",
    tags: ["Next.js", "Groq AI", "Three.js", "Playwright"],
    link: "https://github.com/lawrancewilliam/Mini-project",
  },
  {
    tier: "Computer vision",
    title: "Neural upscaler",
    subtitle: "Image super-resolution",
    desc: "Upscales low-resolution images four times with convolutional networks and ESRGAN, rebuilding sharp high-frequency edges on a local GPU.",
    tags: ["Python", "PyTorch", "OpenCV", "PIL"],
    link: "https://github.com/Kishore1700/image-upscaler",
  },
  {
    tier: "Learning platform",
    title: "Learnify",
    subtitle: "Interactive e-learning system",
    desc: "A learning management system in object-oriented PHP and MySQL with asynchronous progress tracking, automated quizzes and completion certificates.",
    tags: ["PHP", "MySQL", "JavaScript", "Apache"],
    link: "https://github.com/Kishore1700/Learnify",
  },
  {
    tier: "Collaboration",
    title: "Campus Repo",
    subtitle: "Academic resource platform",
    desc: "A shared repository where students upload and find notes and resources, indexed by subject and semester, with role-based accounts.",
    tags: ["PHP", "MySQL", "Bootstrap", "File API"],
    link: "https://github.com/lawrancewilliam/Campus-repo",
  },
];

export const education = [
  { degree: "Master of Computer Applications (MCA)", place: "Sona College of Technology", period: "2025 — 2027", score: "CGPA 7.6 / 10" },
  { degree: "Bachelor of Computer Applications (BCA)", place: "Sona College of Arts & Science", period: "2022 — 2025", score: "CGPA 6.9 / 10" },
  { degree: "Higher Secondary Certificate (Class 12)", place: "Sarada Balamandir Higher Secondary School", period: "2021 — 2022", score: "69%" },
  { degree: "Secondary School Leaving Certificate (Class 10)", place: "Sarada Balamandir Higher Secondary School", period: "2019 — 2020", score: "52%" },
];

export const internship = {
  company: "Odugaa Tech",
  role: "Engineering intern, Internet of Things",
  points: [
    "Programmed device functions, input mapping and board routines on Arduino microcontrollers.",
    "Integrated hardware sensors and analogue signals for reliable hardware–software connectivity.",
    "Tested communication protocols and real-time data retrieval in embedded environments.",
  ],
};

export const certifications = [
  { title: "Robotic Process Automation", issuer: "UiPath" },
  { title: "Oracle Cloud Infrastructure Architecture", issuer: "Oracle" },
  { title: "Employability & Life Skills", issuer: "Infosys UNNATI" },
  { title: "Web Application Development Using AI", issuer: "SymphoZen Labs" },
  { title: "Programming in Java", issuer: "NPTEL" },
];
