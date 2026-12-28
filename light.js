// Stage light, eclipse and water. All surfaces are computed locally.
(() => {
let rand=97513
const r=()=>((rand=(Math.imul(1664525,rand)+1013904223)>>>0)/4294967296)
const map=Float32Array.from({length:1024**2},()=>r()*2-1)
function n(x,y){
 const a=Math.floor(x), b=Math.floor(y)
 let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v)
 const i=((b&1023)<<10),j=(((b+1)&1023)<<10),h=a&1023,k=(a+1)&1023
 return (1-v)*(map[i+h]*(1-u)+map[i+k]*u)+v*(map[j+h]*(1-u)+map[j+k]*u)
}
function cloud(x,y,l=7){let s=0,a=.52;for(let k=0;k<l;k++){s+=n(x,y)*a;const t=x*1.65+y*1.3;y=y*1.65-x*1.3;x=t;a*=.58}return s}
const {abs,sqrt,exp,pow,max,min,sin,cos}=Math
const norm=x=>min(1,max(0,x)),gauss=x=>exp(-x*x)

function texture(w,h,f) {
 const tx=document.createElement('canvas');tx.width=w;tx.height=h;
 const c=tx.getContext('2d'),data=c.createImageData(w,h);
 let k=0;const out=data.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const rgb=f(x/w,y/h);
   out[k++]=rgb[0];out[k++]=rgb[1];out[k++]=rgb[2];out[k++]=255;
 }
 c.putImageData(data,0,0);return tx;
}
function apply(canvas,source){
 canvas.width=source.width;canvas.height=source.height;
 canvas.getContext('2d').drawImage(source,0,0);
}
const side=innerWidth<650?740:1080;
const moon=texture(side,side,(u,v)=>{
 let x=(u-.5)*3.28,y=(v-.5)*3.28,d=sqrt(x*x+y*y)
 if(d>1.64)return [0,0,0]
 // Illumination grazing a rough, dark sphere.
 let light=norm(.48-.43*x+.25*y),k=light**2
 let z=sqrt(max(0,1-d*d)),a=cloud(x*4+1.4*z,y*4-z,7),b=cloud(x*23,y*23+4*z,6)
 let c=cloud(x*113+9*z,y*113-z,4)
 let e=d-1+.00055*b+.00045*c
 let rim=(.14+.96*k)*(.8+.31*a+.16*c)
 let haze=cloud(3*x+2+a,3*y+3+b,6)
 let outer=e>0?(exp(-e/.20)*.26+exp(-e/.045)*.36+exp(-e/.009)*.54)*(1.2+.88*haze+.27*b+.12*c)*(.04+.96*k)*norm((1.64-d)*3.5):0
 let core=0
 if(e<0){
  let surface=max(.08,.73+.49*a+.67*b+.51*c+(r()-.5)*.26)
  let f=k*k
  core=(.021+.044*k)*surface*(.72+.28*d)+surface*(.14*k*exp(e/.18)+.46*f*exp(e/.049)+.76*f*exp(e/.009))
 }
 const gleam=gauss(e/.0037)*rim*1.6+.12*gauss(e/.0033)
 let o=core+outer+gleam, s=(r()-.5)*min(o*120,26)
 let pale=norm((o-.24)*1.65)
 return [o*271+s,o*(175+pale*47)+s,o*(92+pale*91)+s]
})

document.querySelectorAll('.aureole').forEach(c=>apply(c,moon));
const water=texture(side*1.4|0,345,(u,v)=>{
 let x=u*2-1,z=v+.096, p=x*20/(.36+z),q=52*Math.log(z)
 function wave(p,q){return n(p*.7,q*.76)+n(p*1.45,q*1.55)*.55+n(p*3.65,q*3)*.3+n(p*7,q*4.5)*.27+n(p*.19,q*.16)*1.75}
 const s=wave(p,q),g=wave(p,q+.23),d=s-g
 const b=cloud(p*.48,q*.10,4)
 let l=gauss((x+.18+.08*b)/(.085+v*.27))+.56*gauss((x-.20-.04*b)/(.046+v*.23))+.12*gauss((x+.18)/.52)
 let m=gauss((d-.34)*3.3), shine=m*m*(.27+.73*norm(s+.1))*(.62+.6*n(4*p,q))
 let o=(.2+.8*gauss(x/.56))*(.032*(.7+s*.3)+m*.031)+l*(.08+.28*m+.7*shine)*(.7+.3*b)
 o*=norm(v*35)*pow(1-v,1.7)*norm((1-abs(x))*4)*(.75+.48*r())
 return [o*264,o*195,o*128]
})

apply(document.getElementById('tide'),water);
})();
