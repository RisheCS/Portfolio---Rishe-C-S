# Portfolio website prompt

Build a polished, responsive personal portfolio website for **Rishe C S**, a full-stack software developer. Create the complete project in the current folder. Use React, TypeScript and Vite, with clean reusable components and responsive CSS. Include a README with setup and deployment instructions.

## Design direction

Create a modern, professional developer portfolio with a deep navy background, subtle blue and teal accents, crisp typography, generous spacing and restrained motion. Use an editorial layout with a strong hero, clear section headings and well-designed project cards. Make the site responsive across phones, tablets and desktops. Support keyboard navigation, visible focus states, sufficient contrast and reduced motion preferences. Avoid generic stock imagery and excessive animation.

## Content

Use the following resume facts. Do not invent achievements, metrics, employers, project links or qualifications.

- Name: Rishe C S
- Role: Full-Stack Software Developer
- Location: Tamil Nadu, India
- Email: rishe3518@gmail.com
- LinkedIn: https://linkedin.com/in/rishe-c-s
- GitHub: https://github.com/RisheCS
- Summary: Full-stack developer experienced in REST APIs, React and TypeScript, PostgreSQL and AI-integrated applications.

### Experience

**JOY IT SOLUTIONS PVT. LTD.** — February 2026 to present

- Data Engineer Intern, February 2026 to 14 June 2026
- Full-Time Employee, 15 June 2026 to present
- JOY ATS, Full-Stack Developer, March to September 2026. Developed C# and ASP.NET Core REST APIs for job postings, contributed to AI Search for finding relevant applicants, built applicant tagging features, and built and tested React and TypeScript frontend features.
- ESG – GreenMetrics, Full-Stack Developer, September 2026 to present. Develop and maintain C# and ASP.NET Core REST APIs, build React and TypeScript workflows for configurable emission factors and data entry, work with PostgreSQL, and investigate frontend and backend issues.
- Continue managing ATS deployment processes and user administration alongside ESG work.

### Skills

- Languages: C#, Java, Python, TypeScript, JavaScript, SQL, HTML, CSS
- Backend: .NET, ASP.NET Core, REST APIs, Flask, Node.js, Express.js
- Frontend: React, TypeScript, JavaScript, HTML, CSS
- Databases: PostgreSQL, MongoDB
- AI and ML: NLP, RAG pipelines, AI agents, LLM integration, vector search, predictive modeling, feature engineering
- Tools: Git, GitHub, Jira, Azure, Swagger, VS Code

### Projects

1. **Speech-to-Sign Language Converter** — A Flask web application that maps recognized speech to Indian Sign Language gestures displayed as images or GIFs. Best Concept Award, Tech Day 2024.
2. **Product Demand Forecasting for New Products** — A regression-based model using structured and synthetic datasets, with features including price, seasonality and market conditions.
3. **Multilingual Scam SMS and Call Detection** — Final-year project proposing an NLP and ML approach to identify potentially fraudulent messages and calls across languages. An awareness-support feature was planned to explain fraud indicators.

### Education and achievements

- Akshaya College of Engineering and Technology, November 2022 to May 2026
- B.Tech in Computer Science and Business Systems, CGPA 8.20
- Best Concept Award, Tech Day 2024, for the Speech-to-Sign Language Converter
- Certifications: MongoDB for Students, Java, HTML & CSS, User Experience Design Fundamentals, Power BI Workshop

## Site structure and interactions

1. A sticky navigation bar with links to About, Experience, Projects, Skills, Education and Contact. Include a responsive mobile menu.
2. A hero introducing Rishe C S and the developer role, with a concise summary, a View Projects button and a Contact Me button. Use an abstract code-inspired visual made with CSS or SVG.
3. An About section with a concise professional introduction.
4. An Experience timeline showing the internship, full-time transition and work on JOY ATS and GreenMetrics. Preserve the overlapping dates.
5. Project cards with descriptions, relevant technologies only where supported by the resume, and the award where applicable. Do not add fake repository or demo buttons. Make project details accessible through expandable panels or dedicated sections.
6. Skills grouped by category, using readable tags or lists without fabricated proficiency percentages.
7. Education, awards and certifications.
8. A contact section with a working email link and LinkedIn and GitHub links. Keep the phone number off the public site by default.
9. A compact footer with navigation or social links.

## Implementation and checks

- Keep resume content in a dedicated typed data file so it is easy to update.
- Use semantic HTML, descriptive link text, accessible icons and sensible page metadata.
- Make navigation, mobile menu and project interactions functional. Use real links for external profiles.
- Avoid requiring API keys or a backend. A contact form is optional only if it has a real submission mechanism.
- If a resume download is included, use an actual provided PDF and a valid local asset path. Otherwise omit the download button.
- Run the build and check for TypeScript errors. Verify the layout at mobile and desktop widths.
- Document how to install dependencies, run locally, build and deploy.
