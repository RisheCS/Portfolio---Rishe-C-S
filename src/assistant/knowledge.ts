import { experience, profile, projects, skills } from '../data'

export type KnowledgeEntry = {
  id: string
  title: string
  text: string
  href: string
  terms: string[]
}

// Only public portfolio content belongs in this index.
export const knowledge: KnowledgeEntry[] = [
  {
    id: 'about', title: 'About Rishe', href: '#about',
    text: `${profile.name} is a ${profile.role} based in ${profile.location}. He works across backend APIs, frontend interfaces and databases, with an interest in AI integration, clean code and maintainable applications.`,
    terms: ['about', 'bio', 'profile', 'who', 'location', 'based', 'where', 'developer', 'rishe'],
  },
  ...skills.map((group, i) => ({
    id: `skills-${i}`, title: group.title, href: '#about',
    text: `Rishe’s ${group.title.toLowerCase()} skills include ${group.items.join(', ')}.`,
    terms: ['skills', 'technologies', 'tech stack', 'tools', group.title, ...group.items],
  })),
  ...projects.map((project, i) => ({
    id: `project-${i}`, title: project.title, href: '#projects',
    text: `${project.title}. ${project.description} ${project.details} Technologies and methods include ${project.tags.join(', ')}.`,
    terms: ['project', 'portfolio', project.category, project.title, ...project.tags],
  })),
  ...experience.map((item, i) => ({
    id: `experience-${i}`, title: `${item.title} at ${item.company}`, href: '#experience',
    text: `${item.title} at ${item.company} (${item.date}). ${item.details.join(' ')}`,
    terms: ['experience', 'work', 'job', 'employment', 'company', item.title, item.company, ...item.tags],
  })),
  {
    id: 'contact', title: 'Contact Rishe', href: '#contact',
    text: `Contact Rishe at ${profile.email}. His GitHub is ${profile.github} and LinkedIn is ${profile.linkedin}. You can also use the portfolio contact form to prepare an email.`,
    terms: ['contact', 'email', 'reach', 'github', 'linkedin', 'hire', 'connect'],
  },
  {
    id: 'resume', title: 'View CV', href: './rishe-cs-resume.pdf',
    text: 'Use the View CV button in the hero section to open Rishe’s resume as a PDF.',
    terms: ['resume', 'cv', 'curriculum vitae', 'download', 'pdf'],
  },
]

export const embeddingText = (entry: KnowledgeEntry) => `${entry.title}. ${entry.text} Topics: ${entry.terms.join(', ')}.`

export function fingerprint(text: string): string {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  return (hash >>> 0).toString(16)
}
