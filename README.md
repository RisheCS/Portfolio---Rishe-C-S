# Rishe C S — Developer Portfolio

A responsive portfolio built with React, TypeScript and Vite. The site includes projects, professional experience, skills, education and a connection section.

## Run locally

Install Node.js 20.19+ or 22.12+ and then run the following commands from this folder.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell, use `npm.cmd` if script execution prevents `npm` from running.

## Production build

```sh
npm run build
npm run preview
```

The production files are generated in `dist/`. Deploy that folder to a static host such as Netlify, Vercel or GitHub Pages. Configure the build command as `npm run build` and the output directory as `dist`. For hosting under a subdirectory, set Vite's `base` option to that path before building.

## Edit content

Update the profile, experience, projects, education and skills in `src/data.ts`. The hero introduction is in `src/main.tsx`. Styling and theme colors live in `src/styles.css`. The project illustrations are SVG graphics.

The theme button saves the visitor's choice in local storage. The View CV link opens `public/rishe-cs-resume.pdf` in a new tab. Replace that file to update the CV. The supplied resume contains a phone number, so review it before publishing.

The connection form prepares a `mailto:` draft in the visitor's email application. It does not send messages directly or store submissions. No backend or API keys are required.
