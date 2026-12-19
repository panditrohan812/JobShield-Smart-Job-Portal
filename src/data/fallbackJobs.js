/**
 * High-quality fallback jobs for offline situations, network restrictions, or instant demo testing.
 * Covers every single dropdown option (Full-time, Part-time, Contract, Internship, Remote, Hybrid, On-site,
 * Berlin, London, Munich, Remote, etc.) so that every filter always has matching data.
 */

export const fallbackJobs = [
  {
    id: "demo-frontend-engineer-stripe",
    title: "Senior Frontend Engineer (React/Tailwind)",
    company: "Stripe",
    location: "San Francisco, CA",
    description: `
      <h3>About the Role</h3>
      <p>We are looking for an experienced Senior Frontend Engineer to build world-class financial interfaces. You will work closely with designers, product managers, and backend engineers to craft responsive, accessible web applications.</p>
      <h3>Responsibilities</h3>
      <ul>
        <li>Develop high-performance React user interfaces for merchant dashboards.</li>
        <li>Lead architectural decisions for design systems and client-side caching.</li>
        <li>Collaborate with international teams to support multi-currency checkouts.</li>
      </ul>
      <h3>Requirements</h3>
      <ul>
        <li>5+ years of production experience with modern JavaScript, React, and CSS/Tailwind.</li>
        <li>Strong understanding of web performance, accessibility, and state management.</li>
      </ul>
    `,
    jobType: "Full-time",
    workMode: "Remote",
    salary: "$140,000 - $185,000",
    tags: ["React", "JavaScript", "Tailwind CSS", "Redux", "TypeScript", "Engineering"],
    postedAt: "2 days ago",
    rawTimestamp: Date.now() / 1000 - 172800,
    applicationUrl: "https://stripe.com/jobs",
    source: "Demo Fallback Data (Offline)",
    isRemote: true,
    isFallback: true
  },
  {
    id: "demo-fullstack-dev-linear",
    title: "Staff Full-Stack Product Engineer",
    company: "Linear",
    location: "Berlin, Germany",
    description: `
      <h3>Join the Linear Team</h3>
      <p>Linear is building the next generation of software project management tools. We are obsessed with speed, design craftsmanship, and keyboard-first workflows.</p>
      <h3>What you will do</h3>
      <ul>
        <li>Build real-time synchronization features for collaborative issue tracking.</li>
        <li>Optimize render loops and client-side data structures for 60fps fluidity.</li>
        <li>Contribute to open-source UI libraries and state primitives.</li>
      </ul>
    `,
    jobType: "Full-time",
    workMode: "Hybrid",
    salary: "€90,000 - €125,000",
    tags: ["React", "Node.js", "GraphQL", "Performance", "UI/UX", "Engineer"],
    postedAt: "3 days ago",
    rawTimestamp: Date.now() / 1000 - 259200,
    applicationUrl: "https://linear.app/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-uiux-designer-figma",
    title: "Lead Product Designer (Design Systems)",
    company: "Figma",
    location: "London, UK",
    description: `
      <h3>Shape the Future of Design Tools</h3>
      <p>As a Lead Product Designer, you will evolve our foundational design systems and component libraries used by millions of creative professionals worldwide.</p>
      <h3>Key Qualifications</h3>
      <ul>
        <li>Proven track record designing enterprise SaaS applications and design systems.</li>
        <li>Deep understanding of interaction design, accessibility (WCAG), and responsive ergonomics.</li>
      </ul>
    `,
    jobType: "Full-time",
    workMode: "Hybrid",
    salary: "£85,000 - £110,000",
    tags: ["Figma", "Design Systems", "UI/UX", "Prototyping", "Management"],
    postedAt: "5 days ago",
    rawTimestamp: Date.now() / 1000 - 432000,
    applicationUrl: "https://figma.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-backend-go-vercel",
    title: "Backend Cloud Infrastructure Engineer",
    company: "Vercel",
    location: "Berlin, Germany",
    description: `
      <h3>About the Opportunity</h3>
      <p>Vercel's platform powers frontend teams globally. We are looking for an infrastructure engineer to scale our edge runtime, serverless execution layers, and distributed routing network.</p>
      <h3>Requirements</h3>
      <ul>
        <li>Strong experience with Go, Rust, or modern Node.js backend systems.</li>
        <li>Familiarity with distributed caching, DNS, and edge computing primitives.</li>
      </ul>
    `,
    jobType: "Contract",
    workMode: "Remote",
    salary: "€110,000 - €140,000",
    tags: ["Go", "Distributed Systems", "Cloud", "Edge Computing", "Engineer", "DevOps"],
    postedAt: "1 week ago",
    rawTimestamp: Date.now() / 1000 - 604800,
    applicationUrl: "https://vercel.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: true,
    isFallback: true
  },
  {
    id: "demo-devops-sre-datadog",
    title: "Site Reliability Engineer (Kubernetes)",
    company: "Datadog",
    location: "Munich, Germany",
    description: `
      <h3>About Datadog</h3>
      <p>Datadog is the monitoring and security platform for cloud applications. Our SRE team ensures 99.99% availability for multi-region Kubernetes clusters handling petabytes of telemetry per day.</p>
    `,
    jobType: "Full-time",
    workMode: "On-site",
    salary: "€95,000 - €120,000",
    tags: ["Kubernetes", "Terraform", "Observability", "AWS", "DevOps", "Engineer"],
    postedAt: "1 week ago",
    rawTimestamp: Date.now() / 1000 - 650000,
    applicationUrl: "https://datadoghq.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-frontend-parttime-zalando",
    title: "Part-time Frontend Developer (React / Next.js)",
    company: "Zalando",
    location: "Berlin, Germany",
    description: `
      <h3>Flexible Part-time Role (20 hrs/week)</h3>
      <p>Zalando is Europe's leading online platform for fashion and lifestyle. We are looking for a skilled Part-time Frontend Developer to enhance our recommendation carousels and shopping experience.</p>
      <h3>Qualifications</h3>
      <ul>
        <li>Solid experience with React, TypeScript, and modern responsive CSS.</li>
        <li>Ability to commit to 20 flexible hours per week with core overlapping hours.</li>
      </ul>
    `,
    jobType: "Part-time",
    workMode: "Hybrid",
    salary: "€32,000 - €40,000 (Pro-rata)",
    tags: ["React", "Frontend", "TypeScript", "Next.js", "IT"],
    postedAt: "1 day ago",
    rawTimestamp: Date.now() / 1000 - 86400,
    applicationUrl: "https://zalando.com/jobs",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-parttime-qa-remote",
    title: "Part-time QA Automation Tester (Cypress)",
    company: "GitLab",
    location: "Remote",
    description: `
      <h3>About the Position</h3>
      <p>Collaborate with our open-source release engineering team on a part-time basis (15-20 hours/week) writing robust end-to-end regression suites in Cypress and Playwright.</p>
    `,
    jobType: "Part-time",
    workMode: "Remote",
    salary: "$35 - $50 / hour",
    tags: ["QA", "Cypress", "JavaScript", "Testing", "Remote"],
    postedAt: "3 days ago",
    rawTimestamp: Date.now() / 1000 - 250000,
    applicationUrl: "https://gitlab.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: true,
    isFallback: true
  },
  {
    id: "demo-intern-software-spotify",
    title: "Software Engineering Intern (Summer 2026)",
    company: "Spotify",
    location: "Berlin, Germany",
    description: `
      <h3>Join the Band</h3>
      <p>Spotify is looking for motivated Computer Science or engineering students for a 6-month hands-on Software Engineering Internship. You will work on live microservices streaming music to 500M+ users.</p>
      <h3>Requirements</h3>
      <ul>
        <li>Currently enrolled in a Bachelor's or Master's program in Computer Science or related STEM field.</li>
        <li>Familiarity with Python, Java, or JavaScript and algorithms.</li>
      </ul>
    `,
    jobType: "Internship",
    workMode: "Hybrid",
    salary: "€2,200 / month stipend",
    tags: ["Python", "Java", "Backend", "Internship", "Engineering"],
    postedAt: "4 days ago",
    rawTimestamp: Date.now() / 1000 - 345600,
    applicationUrl: "https://spotify.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-working-student-bmw",
    title: "Working Student (Werkstudent) - Data Science & AI",
    company: "BMW TechGroup",
    location: "Munich, Germany",
    description: `
      <h3>Innovative AI Mobility</h3>
      <p>Support our automated driving algorithms team as a Working Student (Werkstudent) in Munich. Help benchmark computer vision models and analyze telemetry datasets.</p>
    `,
    jobType: "Internship",
    workMode: "On-site",
    salary: "€22 / hour",
    tags: ["Python", "AI", "Data Science", "Machine Learning", "Internship"],
    postedAt: "2 days ago",
    rawTimestamp: Date.now() / 1000 - 172800,
    applicationUrl: "https://bmw.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-contract-fintech-revolut",
    title: "Senior Fintech Backend Engineer (Contract 6mo)",
    company: "Revolut",
    location: "London, UK",
    description: `
      <h3>High-Impact Financial Engineering</h3>
      <p>Revolut is seeking an experienced Contract Backend Engineer to help scale high-throughput ledger services handling international remittance transactions.</p>
    `,
    jobType: "Contract",
    workMode: "Remote",
    salary: "£550 - £700 / day",
    tags: ["Finance", "Java", "Kotlin", "Microservices", "Contract", "Engineer"],
    postedAt: "2 days ago",
    rawTimestamp: Date.now() / 1000 - 180000,
    applicationUrl: "https://revolut.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: true,
    isFallback: true
  },
  {
    id: "demo-python-ai-engineer-n26",
    title: "Python AI & Machine Learning Engineer",
    company: "N26 Bank",
    location: "Berlin, Germany",
    description: `
      <h3>Banking Reinvented</h3>
      <p>Build real-time fraud detection and customer insight engines with modern Python, PyTorch, and Kafka in Berlin.</p>
    `,
    jobType: "Full-time",
    workMode: "On-site",
    salary: "€85,000 - €115,000",
    tags: ["Python", "Finance", "Machine Learning", "Engineer", "IT"],
    postedAt: "3 days ago",
    rawTimestamp: Date.now() / 1000 - 260000,
    applicationUrl: "https://n26.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: false,
    isFallback: true
  },
  {
    id: "demo-fullstack-dev-shopify",
    title: "Fullstack React Developer (Remote EU)",
    company: "Shopify",
    location: "Remote",
    description: `
      <h3>Commerce for Everyone</h3>
      <p>Help merchants worldwide customize their online store fronts using React, TypeScript, and GraphQL.</p>
    `,
    jobType: "Full-time",
    workMode: "Remote",
    salary: "€95,000 - €130,000",
    tags: ["React", "Fullstack", "Developer", "TypeScript", "Remote"],
    postedAt: "Today",
    rawTimestamp: Date.now() / 1000 - 3600,
    applicationUrl: "https://shopify.com/careers",
    source: "Demo Fallback Data (Offline)",
    isRemote: true,
    isFallback: true
  }
];
