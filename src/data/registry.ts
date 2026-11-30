import { Skills } from '../components/Skills'
import { AboutMe } from '../components/about/AboutMe'
import { MyWorks } from '../components/works/MyWorks'
import { Experiences } from '../components/experience/Experiences'
import { Activities } from '../components/activities/Activities'
import { MyToolKit } from '../components/toolkit/MyToolKit'
import { ResourceCollection } from '../components/resources/ResourceCollection'
import { MyMusic } from '../components/music/MyMusic'
import { MoviesAndSeries } from '../components/cinema/MoviesAndSeries'
import { ContactMe } from '../components/contact/ContactMe'
import { Settings } from '../components/settings/Settings'
import { Finder } from '../components/finder/Finder'
import { registeredAppIds } from './applicationIds'
import { defaultPinned, phonePinned } from './layoutDefaults'
import type { ComponentType } from 'react'

function app(name: string, icon: string, top: string, bottom: string, component?: ComponentType) {
  return { name, icon, top, bottom, component }
}

export const applications = {
  about: app('About Me', 'profile', '#e6bf77', '#9a5929', AboutMe),
  skills: app('Skills', 'code', '#55c4ff', '#2049c0', Skills),
  works: app('My Works', 'folder', '#86e9ff', '#1879c7', MyWorks),
  experiences: app('Experiences', 'briefcase', '#e0aa72', '#76452e', Experiences),
  toolkit: app('My ToolKit', 'wrench', '#dce6ef', '#607085', MyToolKit),
  resources: app('Resource Collection', 'book', '#ffbd55', '#ec6e16', ResourceCollection),
  music: app('My Music', 'note', '#1ed760', '#101411', MyMusic),
  movies: app('Movies & Series Recommendations', 'clapper', '#8c72a8', '#392849', MoviesAndSeries),
  contact: app('Contact Me', 'contacts', '#efeee8', '#93989d', ContactMe),
  resume: app('Resume', 'pdf', '#ff7972', '#c32c32'),
  settings: app('Settings', 'gears', '#d9dce0', '#7b828b', Settings),
  finder: app('Finder', 'face', '#90dfff', '#2d98f0', Finder),
  terminal: app('Terminal', 'prompt', '#53565c', '#141519'),
  activities: app('Activities', 'activities', '#ffb85c', '#d94b22', Activities),
  linkedin: app('LinkedIn', 'linkedin', '#0a66c2', '#064b91'),
  instagram: app('Instagram', 'instagram', '#feda75', '#833ab4'),
  email: app('Email', 'mail', '#56c8ff', '#0869d8'),
  github: app('GitHub', 'github-app', '#464b52', '#17191d'),
}
export type Application = keyof typeof applications
export const applicationIds = registeredAppIds as unknown as Application[]
export { defaultPinned, phonePinned }

export function getAppPresentation(id: Application, handheld: boolean) {
  if (handheld && id === 'finder') {
    return { ...applications.finder, name: 'Files', icon: 'files', top: '#ffffff', bottom: '#e6effc' }
  }
  return applications[id]
}
export type AppWindow = { application: Application; minimized: boolean }

export const welcome = {
  desktop: 'Welcome to Hariprasath Mac',
  tablet: 'Welcome to Hariprasath iPad',
  mobile: 'Welcome to Hariprasath LV Phone',
} as const


