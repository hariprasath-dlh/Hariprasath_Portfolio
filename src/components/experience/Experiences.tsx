import { BrainCircuit, ChartNoAxesCombined, Database, MessagesSquare, Network, ScanSearch, Shapes, Sigma } from 'lucide-react'
import '../../styles/experience.css'

const entry = {
  designation: 'Data Science Intern',
  company: 'Zgrow Solutions Pvt. Ltd.',
  location: 'Chennai, Tamil Nadu, India',
  description: 'Gained practical industry exposure to Data Science, Machine Learning, and Generative AI through hands-on internship activities. Worked with regression, classification, and clustering techniques to understand data analysis methods and their applications in real-world problem-solving. Explored machine learning workflows, data-driven approaches, and analytical techniques for identifying patterns and interpreting data. Also gained exposure to Natural Language Processing (NLP), Prompt Engineering, and Generative AI application development, developing a broader understanding of how emerging AI technologies can be applied to practical use cases. The experience enhanced my analytical approach, technical problem-solving, and understanding of data-driven technologies.'
}
const areas = [
  ['Regression',Sigma],['Classification',Shapes],['Clustering',Network],['Data Analysis',ChartNoAxesCombined],
  ['Machine Learning',BrainCircuit],['NLP',MessagesSquare],['Prompt Engineering',ScanSearch],['Generative AI',Database]
] as const
export function Experiences() {
  return <main className="experience-page"><header><h1>MY EXPERIENCES</h1></header>
    <section className="experience-profile" aria-label="Internship">
      <div className="company-mark" aria-label="Temporary company logo placeholder">ZG</div>
      <div><h2>{entry.designation}</h2><p className="experience-company">{entry.company}</p><p className="experience-location">{entry.location}</p></div>
    </section>
    <section className="experience-domains" aria-label="Experience domains">{['Data Science','Machine Learning','Generative AI'].map(domain=><span key={domain}>{domain}</span>)}</section>
    <section className="experience-overview"><h2>EXPERIENCE OVERVIEW</h2><p>{entry.description}</p></section>
    <section className="experience-areas"><h2>AREAS OF EXPOSURE</h2><ul>{areas.map(([name,Icon])=><li key={name}><Icon aria-hidden="true"/><span>{name}</span></li>)}</ul></section>
  </main>
}
