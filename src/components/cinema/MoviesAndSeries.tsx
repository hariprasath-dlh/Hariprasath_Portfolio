import { useState } from 'react'
import { moviePosters,seriesPostersList,type CinemaPoster } from '../../data/cinema'
import '../../styles/cinema.css'

function Poster({poster}:{poster:CinemaPoster}){
  return <div className="cinema-poster" style={{'--poster-glow':poster.glow} as React.CSSProperties}>
    <img src={poster.src} alt={poster.title} loading="lazy"/>
  </div>
}

export function MoviesAndSeries(){
  const [selection,setSelection]=useState<'movies'|'series'>('movies')
  const posters=selection==='movies'?moviePosters:seriesPostersList
  return <main className="cinema-page">
    <header className="cinema-heading"><p>MY PERSONAL COLLECTION</p><h1>THE CINEMA VAULT</h1><span>Stories that stayed with me long after the credits rolled.</span></header>
    <div className="cinema-segments" role="group" aria-label="Choose Movies or Series">
      <button type="button" aria-pressed={selection==='movies'} onClick={()=>setSelection('movies')}>Movies <span>(10)</span></button>
      <button type="button" aria-pressed={selection==='series'} onClick={()=>setSelection('series')}>Series <span>(10)</span></button>
    </div>
    <section className="cinema-gallery" key={selection} aria-label={selection==='movies'?'Movies':'Series'}>
      {posters.map(poster=><Poster key={poster.title} poster={poster}/>) }
    </section>
  </main>
}
