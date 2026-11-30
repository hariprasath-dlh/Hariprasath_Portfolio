const posters=import.meta.glob<string>('../assets/cinema/movies/*.webp',{eager:true,query:'?url',import:'default'})
const seriesPosters=import.meta.glob<string>('../assets/cinema/series/*.webp',{eager:true,query:'?url',import:'default'})
export type CinemaPoster={title:string;src:string;glow:string}

export const moviePosters:CinemaPoster[]=[
 {title:'3 Idiots',src:posters['../assets/cinema/movies/3 Idiots.webp'],glow:'#d4b44e'},
 {title:'Kaithi',src:posters['../assets/cinema/movies/Kaithi.webp'],glow:'#294c82'},
 {title:'Maharaja',src:posters['../assets/cinema/movies/Maharaja.webp'],glow:'#9a684a'},
 {title:'Panchathanthiram',src:posters['../assets/cinema/movies/Panchathanthiram.webp'],glow:'#a67435'},
 {title:'Ratsasan',src:posters['../assets/cinema/movies/Ratsasan.webp'],glow:'#903b2f'},
 {title:'Sardar Udham',src:posters['../assets/cinema/movies/Sardar Udham.webp'],glow:'#6d7663'},
 {title:'Shutter Island',src:posters['../assets/cinema/movies/Shutter Island.webp'],glow:'#7189ac'},
 {title:'Soorarai Pottru',src:posters['../assets/cinema/movies/Soorarai Pottru.webp'],glow:'#d9a940'},
 {title:'The Shawshank Redemption',src:posters['../assets/cinema/movies/The Shawshank Redemption.webp'],glow:'#9a7147'},
 {title:'Tumbbad',src:posters['../assets/cinema/movies/Tumbbad.webp'],glow:'#8f1c24'},
]
export const seriesPostersList:CinemaPoster[]=[
 {title:'Aspirants',src:seriesPosters['../assets/cinema/series/Aspirants.webp'],glow:'#629d93'},
 {title:'Brooklyn Nine-Nine',src:seriesPosters['../assets/cinema/series/Brooklyn Nine-Nine.webp'],glow:'#3e5f8b'},
 {title:'Dark',src:seriesPosters['../assets/cinema/series/Dark.webp'],glow:'#3b5572'},
 {title:'Kota Factory',src:seriesPosters['../assets/cinema/series/Kota Factory.webp'],glow:'#9c9d9d'},
 {title:'Panchayat',src:seriesPosters['../assets/cinema/series/Panchayat.webp'],glow:'#c28145'},
 {title:'Rocket Boys',src:seriesPosters['../assets/cinema/series/Rocket Boys.webp'],glow:'#789994'},
 {title:'Suzhal The Vortex',src:seriesPosters['../assets/cinema/series/Suzhal The Vortex.webp'],glow:'#c7a013'},
 {title:'The Family Man',src:seriesPosters['../assets/cinema/series/The Family Man.webp'],glow:'#647a48'},
 {title:'The Haunting of Hill House',src:seriesPosters['../assets/cinema/series/The Haunting of Hill House.webp'],glow:'#7990a5'},
 {title:'Vilangu',src:seriesPosters['../assets/cinema/series/Vilangu.webp'],glow:'#a24b3d'},
]
