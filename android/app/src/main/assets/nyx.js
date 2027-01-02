// the wallpaper follows whichever background is picked in the app
const NYX_PAGES={signal:'index.html',depth:'depth.html',doors:'doors.html',fractal:'fractal.html',noir:'noir.html',ascii:'ascii.html',video:'video.html'};
if(location.hash==='#wallpaper'&&parent===window){const here=location.pathname.split('/').pop();
 const follow=()=>{try{const page=NYX_PAGES[JSON.parse(localStorage.getItem('nyxLook')).style];if(page&&page!==here)location.replace(page+'#wallpaper')}catch{}};
 follow();setInterval(follow,1000)}
