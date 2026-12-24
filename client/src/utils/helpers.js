// Helpers copied from the original app (sound, notifications, formatting, model loader).
let MODEL=null;
const getModel=()=>{if(!window.mobilenet)return Promise.reject(new Error("library missing"));return MODEL||(MODEL=mobilenet.load({version:2,alpha:1}).catch(e=>{MODEL=null;throw e}))};
function chime(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[880,1175].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);const t=a.currentTime+i*.25;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.start(t);o.stop(t+.65)})}catch(e){}}
function notify(b){try{if("Notification" in window){const go=()=>new Notification("AuraPulse OS",{body:b});if(Notification.permission==="granted")go();else if(Notification.permission==="default")Notification.requestPermission().then(p=>p==="granted"&&go())}}catch(e){}}
const fmt=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(v=>String(v).padStart(2,"0")).join(":");
const tm=iso=>new Date(iso).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
export function severity(sel,SYM){if(!sel.length)return null;if(sel.some(s=>SYM[s].red)||sel.length>=5)return "Severe";return sel.length>=3?"Moderate":"Mild"}
export {getModel,chime,notify,fmt,tm};
