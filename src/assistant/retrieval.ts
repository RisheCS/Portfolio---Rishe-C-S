import { embeddingText, fingerprint, knowledge, type KnowledgeEntry } from './knowledge'
import { embeddings, embeddingFingerprints } from './embeddings'

export type AssistantAnswer = { text: string; sources: { title: string; href: string }[] }
const stop = new Set('a an the is are was were be do does did can could would should will what which who how his him he her she their about tell me more some of for to in on and or with from it this that please rishe cs s'.split(' '))
const tokenize = (s: string) => (s.toLowerCase().replace(/c#/g, ' csharp ').replace(/\.net/g, ' dotnet ').match(/[a-z0-9]+/g) || [])
  .filter(t => !stop.has(t)).map(t => t.length > 4 ? t.replace(/(ing|s)$/, '') : t)
const docTokens = knowledge.map(k => new Set(tokenize(k.title + ' ' + k.text + ' ' + k.terms.join(' '))))
const frequencies = new Map<string, number>()
docTokens.forEach(tokens => tokens.forEach(t => frequencies.set(t, (frequencies.get(t) || 0) + 1)))
function cosine(a: number[], b: number[]) {
  if (a.length !== b.length || !a.length) return 0
  let dot = 0, aa = 0, bb = 0
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; aa += a[i]*a[i]; bb += b[i]*b[i] }
  return aa && bb ? dot / Math.sqrt(aa*bb) : 0
}
const fallback = (): AssistantAnswer => ({
  text: 'I can help with Rishe’s portfolio, projects, skills, experience and contact details. I don’t have enough information to answer that question.',
  sources: [],
})
function answer(entries: KnowledgeEntry[]): AssistantAnswer {
  const sources = entries.map(({ title, href }) => ({ title, href }))
  return { text: entries.map(e => e.text).join('\n\n'), sources }
}

export function retrieve(question: string, vector?: number[]): AssistantAnswer {
  const q = question.trim().toLowerCase()
  const words = [...new Set(tokenize(q))]
  if (/\b(favorite|favourite|preferred|prefer|salary|birthday|age|hobby|hobbies|phone number|married)\b/.test(q)) return fallback()
  if (/\b(who is|introduce|introduction|about rishe|about him|about yourself)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id === 'about'))
  }
  if (/\b(contact|reach|email|linkedin|github)\b|\bget in touch\b/.test(q)) {
    return answer(knowledge.filter(k => k.id === 'contact'))
  }
  if (/\b(databases?|data stores?)\b/.test(q) && !/\b(project|projects)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id === 'skills-1'))
  }
  if (/\b(programming languages?|coding languages?)\b/.test(q)) {
    return { text: 'Rishe’s listed programming languages include C#, Java, Python and JavaScript.', sources: [{ title: 'Technical skills', href: '#about' }] }
  }
  if (/\blanguages\b/.test(q) && !/\b(project|projects|sign|multilingual)\b/.test(q)) {
    return { text: 'Do you mean programming languages? Rishe’s technical skills include C#, Java, Python and JavaScript. I don’t have a list of spoken languages.', sources: [{ title: 'Technical skills', href: '#about' }] }
  }
  if (!words.length) {
    if (/^(hi|hello|hey|good (morning|afternoon|evening))[!. ]*$/.test(q)) {
      return { text: 'Hi! I’m Rishe’s portfolio assistant. Ask me about his projects, skills, experience or how to contact him.', sources: [] }
    }
    return fallback()
  }
  if (/\b(where|who)\b.*\b(work|employer|employed|company)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id === 'experience-0'))
  }
  if (/\b(experience|employment|career|work history)\b/.test(q) &&
      !/\b(project|ats|greenmetrics|intern|internship)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id.startsWith('experience-')))
  }
  if (/\b(skills|technologies|tech stack|tools)\b/.test(q) &&
      !/\b(project|projects|backend|frontend|data|ai|python|react)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id.startsWith('skills-')))
  }
  if (/\bprojects\b/.test(q) && /\b(ai|machine learning|ml|nlp)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id.startsWith('project-') &&
      /machine learning|regression|nlp|speech recognition/i.test(k.text)))
  }
  // Broad questions receive an overview instead of an arbitrary single match.
  if (/\b(skills|technologies|tech stack|tools)\b/.test(q) && !/\b(project|use|uses|used|work|backend|frontend|data|ai|python|react|\.net|c#)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id.startsWith('skills-')))
  }
  if (/\b(projects|portfolio)\b/.test(q) && /\b(list|all|his|rishe|show|portfolio)\b/.test(q) && !/\b(ai|latest|speech|sign|forecast|scam|nlp)\b/.test(q)) {
    return answer(knowledge.filter(k => k.id.startsWith('project-')))
  }
  const ranked = knowledge.map((entry, i) => {
    const title = new Set(tokenize(entry.title))
    const terms = new Set(tokenize(entry.terms.join(' ')))
    let lexical = 0
    for (const word of words) {
      if (!docTokens[i].has(word)) continue
      const idf = Math.log(1 + (knowledge.length + 1) / (1 + (frequencies.get(word) || 0)))
      lexical += idf * (title.has(word) ? 1.7 : terms.has(word) ? 1.25 : .65)
    }
    const current = embeddingFingerprints[entry.id] === fingerprint(embeddingText(entry))
    const semantic = vector && current ? cosine(vector, embeddings[entry.id] || []) : 0
    return { entry, lexical, semantic, score: lexical + Math.max(0, semantic - .22) * 3 }
  }).sort((a,b) => b.score-a.score)
  const top = ranked[0]
  if (!top || (top.lexical < 1.15 && top.semantic < .48)) return fallback()
  return answer([top.entry])
}
