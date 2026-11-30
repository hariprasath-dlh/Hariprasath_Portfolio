import { useState } from 'react'
import '../../styles/music.css'
import anirudh from '../../assets/music-directors/anirudh-ravichander.webp'
import sai from '../../assets/music-directors/sai-abhyankkar.webp'
import hiphop from '../../assets/music-directors/hiphop-tamizha.webp'
import rahman from '../../assets/music-directors/ar-rahman.webp'
import deva from '../../assets/music-directors/deva.webp'
import snake from '../../assets/music-directors/dj-snake.webp'
import harris from '../../assets/music-directors/harris-jayaraj.webp'
import dsp from '../../assets/music-directors/devi-sri-prasad.webp'
import imman from '../../assets/music-directors/d-imman.webp'
import yuvan from '../../assets/music-directors/yuvan-shankar-raja.webp'

const playlistUrl='https://open.spotify.com/playlist/0fQOMxBay8ETYzgYG6ni8H?si=4Lx4v4iOQEyZVMDoBrYZUw'
const embedUrl='https://open.spotify.com/embed/playlist/0fQOMxBay8ETYzgYG6ni8H?utm_source=generator&si=f85507e40f9b4055'
const artists=[
  {name:'Anirudh Ravichander',image:anirudh},
  {name:'Sai Abhyankkar',image:sai},
  {name:'Hiphop Tamizha',image:hiphop},
  {name:'A. R. Rahman',image:rahman},
  {name:'Deva',image:deva},
  {name:'DJ Snake',image:snake},
  {name:'Harris Jayaraj',image:harris},
  {name:'Devi Sri Prasad',image:dsp},
  {name:'D. Imman',image:imman},
  {name:'Yuvan Shankar Raja',image:yuvan},
]
function SpotifyMark(){return <span className="spotify-mark" aria-hidden="true"><i/><i/><i/></span>}
function Artist({name,image}:{name:string;image:string}){
  return <li className="music-artist"><img src={image} alt={name} loading="lazy"/><span>{name}</span></li>
}
export function MyMusic(){
  const [embedFailed,setEmbedFailed]=useState(false)
  return <main className="music-page"><header className="music-heading"><h1>MY MUSIC</h1><p>A little glimpse into my musical world.</p></header>
    <section className="spotify-playlist" aria-labelledby="spotify-playlist-title"><div className="playlist-heading"><SpotifyMark/><span className="sound-pulse" aria-hidden="true"><i/><i/><i/><i/></span><h2 id="spotify-playlist-title">My Spotify Playlist</h2></div>
      <div className="spotify-frame"><iframe data-testid="embed-iframe" title="My Spotify Playlist" src={embedUrl} width="100%" height="352" frameBorder="0" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" onError={()=>setEmbedFailed(true)}/></div>
      <a className="spotify-open" href={playlistUrl} target="_blank" rel="noopener noreferrer">Open in Spotify <span aria-hidden="true">↗</span></a>
      {embedFailed&&<p className="spotify-fallback" role="status">The playlist embed could not load. <a href={playlistUrl} target="_blank" rel="noopener noreferrer">Open the playlist in Spotify</a>.</p>}
    </section>
    <section className="artists-section" aria-labelledby="artists-title"><h2 id="artists-title">MY FAVOURITE MUSIC ARTISTS</h2><ul className="music-artists">{artists.map(artist=><Artist key={artist.name} {...artist}/>)}</ul></section>
  </main>
}
