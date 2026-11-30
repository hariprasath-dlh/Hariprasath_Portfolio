import { Cpu, BrainCircuit, Sprout, GitBranch } from 'lucide-react'
import '../../styles/activities.css'

const activities = [
  {
    year: 2024,
    title: '24-Hour Inter-College Hackathon – SensoGuard',
    description: 'Represented the Artificial Intelligence and Data Science department in a 24-hour inter-college hackathon, collaborating with a four-member team to develop SensoGuard, a software-based device health monitoring system. Contributed to understanding system workflows, implementing backend logic, and integrating device communication using MQTT. The solution monitored device connectivity and operational status, presenting real-time information through a web dashboard. The experience provided practical exposure to backend integration, real-time data handling, and collaborative development under time constraints.',
    Icon: Cpu,
    color: '#246B65',
  },
  {
    year: 2025,
    title: "AIM'35 – National-Level 36-Hour Hackathon | Infynd",
    description: 'Participated in a national-level 36-hour hackathon organised by Infynd at Dr. Mahalingam College of Engineering and Technology, focusing on AI-driven solutions to industry challenges. Collaborated with the team to develop an Autonomous Company Intelligence Agent designed to extract, process, and structure company information from websites. Contributed to designing the system workflow, exploring AI-powered data processing, and integrating live and offline data extraction approaches with fallback handling. Successfully established and demonstrated the core system structure within the competition timeframe.',
    Icon: BrainCircuit,
    color: '#5946A8',
  },
  {
    year: 2025,
    title: 'MSME Idea Hackathon 5.0 – IoT-Based Solar and Irrigation System',
    description: 'Developed an IoT-Integrated Solar Tracking and Soil Moisture Management System to address energy efficiency and water management challenges in agriculture. Integrated automatic solar tracking with soil moisture sensors and IoT-based monitoring to optimise solar energy collection and enable condition-based irrigation. Progressed to the third round of MSME Idea Hackathon 5.0, involving technical documentation, financial planning, and project presentations before evaluators. This experience strengthened my ability to translate practical problems into technology-driven solutions with an emphasis on sustainability and real-world applicability.',
    Icon: Sprout,
    color: '#397E40',
  },
  {
    year: 2026,
    title: 'Agile Development & Problem-Solving Workshop – Descience Open Source Club',
    description: 'Participated in a hands-on workshop conducted by the Descience Open Source Club, exploring problem identification, technical solution pitching, and Agile development methodologies. Gained exposure to collaborative development practices and emerging vibe-coding approaches. Worked with a team to develop a small practical project, applying the concepts and development techniques introduced during the workshop.',
    Icon: GitBranch,
    color: '#B45C29',
  },
] as const

function ActivityEntry({ activity }: { activity: typeof activities[number] }) {
  const { Icon } = activity
  return <article className="activity-entry">
    <div className="activity-symbol" style={{ '--activity-color': activity.color } as React.CSSProperties}><Icon aria-hidden="true" strokeWidth={1.8}/></div>
    <div><h3>{activity.title}</h3><p>{activity.description}</p></div>
  </article>
}

export function Activities() {
  const byYear = activities.reduce<Record<number, typeof activities[number][]>>((groups, activity) => {
    (groups[activity.year] ??= []).push(activity)
    return groups
  }, {})
  return <main className="activities-page"><h1>MY ACTIVITIES</h1>
    {Object.entries(byYear).sort(([a],[b]) => Number(a)-Number(b)).map(([year,entries]) => <section className="activity-year" key={year}>
      <h2>{year}</h2><div>{entries?.map(activity => <ActivityEntry key={activity.title} activity={activity}/>)}</div>
    </section>)}
  </main>
}
