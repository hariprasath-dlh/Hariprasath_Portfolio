import { useState } from 'react'
import '../styles/skills.css'

const categories: Record<string, [string, string][]> = {
  Frontend: [['HTML5','html5'],['CSS3','css3'],['JavaScript','javascript'],['React.js','react'],['Tailwind CSS','tailwindcss']],
  Backend: [['Node.js','nodejs'],['Express.js','express'],['FastAPI','fastapi'],['REST APIs','REST']],
  Programming: [['Java','java'],['Python','python']],
  Database: [['MySQL','mysql']],
  'Version Control & DevOps': [['Git','git'],['GitHub','github'],['GitHub Actions','githubactions'],['CI/CD Pipelines','CI/CD']],
  'Development, Testing & Design Tools': [['Postman','postman'],['VS Code','vscode'],['UI/UX Design','UI/UX']],
}
const categoryNames = ['All Skills', ...Object.keys(categories)]

export function Skills() {
  const [category, select] = useState('All Skills')
  const sections = category === 'All Skills' ? Object.entries(categories) : [[category, categories[category]] as [string, [string,string][]]]
  return <section className="skills-library">
    <h1>SKILLS</h1>
    <nav aria-label="Skill categories">{categoryNames.map(name =>
      <button key={name} aria-pressed={category === name} onClick={() => select(name)}>{name}</button>
    )}</nav>
    <div key={category} className="skills-sections" aria-label={category}>{sections.map(([heading,items]) =>
      <section key={heading}><h2>{heading}</h2><ul aria-label={heading}>{items.map(([name,icon]) =>
        <li key={name}><span aria-hidden="true">{icon === icon.toUpperCase() ? icon : <img src={'/skills/' + icon + '.svg'} alt=""/>}</span>{name}</li>
      )}</ul></section>
    )}</div>
  </section>
}
