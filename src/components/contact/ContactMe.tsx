import { useState } from 'react'
import { ArrowUpRight, Check, Copy, FileText, Mail, MapPin, Phone } from 'lucide-react'
import { useHome } from '../layout/HomeContext'
import { profile } from '../../data/profile'
import portrait from '../../data/blazer.webp'
import '../../styles/contact.css'

export function ContactMe() {
  const { activate } = useHome()
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null)

  async function copy(kind: 'email' | 'phone', value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(kind)
      window.setTimeout(() => setCopied(current => current === kind ? null : current), 1600)
    } catch {
      setCopied(null)
    }
  }

  return <main className="contact-page">
    <header className="contact-heading">
      <p className="contact-eyebrow">THE DIGITAL IDENTITY</p>
      <h1>LET'S CONNECT</h1>
      <p className="contact-intro">Great conversations are where great ideas begin.</p>
    </header>

    <section className="contact-identity" aria-label="Profile">
      <div className="contact-avatar-wrap">
        <span className="contact-pulse contact-pulse-one" aria-hidden="true" />
        <span className="contact-pulse contact-pulse-two" aria-hidden="true" />
        <img className="contact-avatar" src={portrait} alt="Hariprasath LV wearing a blazer" />
      </div>
      <div className="contact-identity-copy">
        <h2>{profile.name}</h2>
        <p className="contact-role">{profile.role}</p>
        <p className="contact-location"><MapPin size={15} aria-hidden="true" />{profile.location}</p>
      </div>
    </section>

    <section className="contact-actions" aria-label="Quick contact">
      <article className="contact-action-card email-action">
        <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}><span className="contact-action-icon"><Mail size={19} /></span><span><strong>Email Me</strong><small>{profile.email}</small></span></a>
        <button type="button" onClick={() => void copy('email', profile.email)} aria-label="Copy email address" title="Copy email address">
          {copied === 'email' ? <Check size={17} /> : <Copy size={16} />}<span>{copied === 'email' ? 'Copied' : 'Copy'}</span>
        </button>
      </article>
      <article className="contact-action-card phone-action">
        <a href={`tel:${profile.phone}`} aria-label={`Call ${profile.phone}`}><span className="contact-action-icon"><Phone size={19} /></span><span><strong>Call Me</strong><small>+91 {profile.phone}</small></span></a>
        <button type="button" onClick={() => void copy('phone', profile.phone)} aria-label="Copy phone number" title="Copy phone number">
          {copied === 'phone' ? <Check size={17} /> : <Copy size={16} />}<span>{copied === 'phone' ? 'Copied' : 'Copy'}</span>
        </button>
      </article>
    </section>

    <section className="contact-socials">
      <div className="contact-section-heading"><div><p>FIND ME ONLINE</p><h2>Across the web</h2></div>
        <button type="button" className="contact-resume" onClick={() => activate('resume')}><FileText size={17} aria-hidden="true"/><span>My Resume</span><ArrowUpRight size={15} aria-hidden="true"/></button>
      </div>
      <div className="contact-social-list">
        {profile.social.map(item => <a className="contact-social-row" key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" style={{ '--social-color': item.color } as React.CSSProperties}>
          <span className="contact-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={item.mark} fill="currentColor" fillRule="evenodd"/></svg></span>
          <span className="contact-social-copy"><strong>{item.name}</strong><small>{item.description}</small></span>
          <ArrowUpRight className="contact-social-arrow" size={18} aria-hidden="true" />
        </a>)}
      </div>
    </section>
  </main>
}
