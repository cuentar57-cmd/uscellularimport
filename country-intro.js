
(()=>{"use strict";
const gate=document.getElementById('usciCountryGate');if(!gate)return;
const panel=gate.querySelector('.usci-country-panel'),grid=gate.querySelector('.usci-country-grid'),title=gate.querySelector('h1');
if(!panel||!grid||!title)return;
gate.classList.add('usci-cinematic');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sky=document.createElement('canvas');sky.className='usci-intro-sky';sky.setAttribute('aria-hidden','true');
const logo=document.createElement('div');logo.className='usci-intro-logo';logo.textContent='US CELLULAR IMPORT';logo.setAttribute('aria-hidden','true');
const ring=document.createElement('div');ring.className='usci-intro-ring';ring.setAttribute('aria-hidden','true');
gate.prepend(sky,logo,ring);
const welcome=document.createElement('div');welcome.className='usci-intro-welcome';welcome.setAttribute('aria-hidden','true');welcome.innerHTML='<img class="usci-welcome-flag" alt=""><div class="usci-welcome-copy"><p class="usci-welcome-hello"></p><strong></strong><p class="usci-welcome-lang"></p><div class="usci-welcome-progress"><i></i></div></div>';gate.append(welcome);
const replay=document.createElement('button');replay.type='button';replay.className='usci-intro-replay';replay.textContent='Repetir intro';panel.append(replay);
const buttons=[...grid.querySelectorAll('[data-usci-select-country]')];
buttons.forEach((b,i)=>{b.style.setProperty('--usci-i',i);const flag=b.querySelector('.usci-country-flag');if(flag){const img=document.createElement('img');img.src='https://flagcdn.com/w160/'+b.dataset.usciSelectCountry.toLowerCase()+'.png';img.alt='';img.onerror=()=>img.remove();flag.append(img)}});
let raf=0,started=0,picking=false,opened=false;
const ctx=sky.getContext('2d');let W=0,H=0,S=0;
const stars=Array.from({length:300},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()*.95+.05}));
function resize(){if(!ctx)return;const d=Math.min(devicePixelRatio||1,2);W=gate.clientWidth;H=gate.clientHeight;S=Math.max(W,H);sky.width=W*d;sky.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
function frame(now){if(!opened||!ctx)return;const t=(now-started)/1000;const speed=t<1.35?.012+Math.min(t*t,1):t<2.6?Math.max(.012,1-(t-1.35)/1.25):.012;ctx.clearRect(0,0,W,H);ctx.lineCap='round';for(const s of stars){const x=W/2+s.x/s.z*S*.35,y=H/2+s.y/s.z*S*.35;s.z-=.001+speed*.018;if(s.z<.025){s.z=1;s.x=Math.random()*2-1;s.y=Math.random()*2-1;continue}ctx.strokeStyle='rgba(210,230,255,'+(1-s.z)+')';ctx.lineWidth=.5+(1-s.z)*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W/2+s.x/s.z*S*.35,H/2+s.y/s.z*S*.35);ctx.stroke()}raf=requestAnimationFrame(frame)}
function play(){if(picking)return;gate.classList.remove('usci-playing');void gate.offsetWidth;gate.classList.add('usci-playing');started=performance.now();cancelAnimationFrame(raf);resize();if(!reduced&&ctx)raf=requestAnimationFrame(frame)}
function sync(){const visible=gate.classList.contains('is-open')||document.documentElement.dataset.usciCountry==='';if(visible&&!opened){opened=true;play()}else if(!visible&&opened){opened=false;cancelAnimationFrame(raf);gate.classList.remove('usci-playing');welcome.classList.remove('show')}}
replay.addEventListener('click',play);window.addEventListener('resize',resize);
new MutationObserver(sync).observe(gate,{attributes:true,attributeFilter:['class','aria-hidden']});
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-usci-country']});
window.USCI_COUNTRY_INTRO=(country,button,finish)=>{if(picking)return;if(reduced){finish();return}picking=true;const r=button.getBoundingClientRect();welcome.style.setProperty('--usci-x',r.left+r.width/2+'px');welcome.style.setProperty('--usci-y',r.top+r.height/2+'px');welcome.querySelector('img').src='https://flagcdn.com/w1280/'+country.code.toLowerCase()+'.png';welcome.querySelector('.usci-welcome-hello').textContent=({es:'Bienvenido',pt:'Bem-vindo',en:'Welcome',nl:'Welkom'})[country.lang];welcome.querySelector('strong').textContent=country.name;welcome.querySelector('.usci-welcome-lang').textContent=({es:'Español',pt:'Português',en:'English',nl:'Nederlands'})[country.lang];welcome.setAttribute('aria-hidden','false');welcome.classList.add('show');setTimeout(()=>{picking=false;welcome.classList.remove('show');welcome.setAttribute('aria-hidden','true');finish()},3000)};
sync();
})();