'use client';
import {useEffect,useRef} from 'react';
export function CreativeScene({variant='market'}:{variant?:'market'|'about'}){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const node=host.current;if(!node)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches||window.matchMedia('(max-width: 640px)').matches)return;
  let disposed=false,cleanup=()=>{};
  // Load WebGL only after the meaningful HTML and image cards are rendered.
  const timer=window.setTimeout(async()=>{
   try{
    const T=await import('three');
    if(disposed)return;
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setClearColor(0,0);
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(40,1,.1,100);camera.position.z=8;
    const group=new T.Group();scene.add(group);
    const ringGeo=new T.TorusGeometry(2.25,.012,8,96);
    const rings=[0,1,2].map(i=>{const material=new T.MeshBasicMaterial({color:i===1?0xf36c49:0xc7cfb6,transparent:true,opacity:.35});const mesh=new T.Mesh(ringGeo,material);mesh.rotation.set(i*.8,.4+i*.6,i*.45);group.add(mesh);return mesh});
    const positions=new Float32Array(150);for(let i=0;i<50;i++){const a=i*2.399;positions[i*3]=Math.cos(a)*(1.6+(i%7)*.17);positions[i*3+1]=Math.sin(a)*(1.2+(i%5)*.2);positions[i*3+2]=Math.sin(i*1.7)*1.4;}
    const pointsGeo=new T.BufferGeometry();pointsGeo.setAttribute('position',new T.BufferAttribute(positions,3));
    const pointsMat=new T.PointsMaterial({color:0xfda785,size:.035,transparent:true,opacity:.72});group.add(new T.Points(pointsGeo,pointsMat));
    const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');canvas.className='creative-webgl';node.prepend(canvas);
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}};
    const ro=new ResizeObserver(resize);ro.observe(node);resize();
    let visible=false,frame=0,px=0,py=0,last=0;
    const draw=(t:number)=>{frame=0;if(disposed||!visible||document.hidden||reduced.matches)return;if(t-last>=33){last=t;group.rotation.y+=.006;group.rotation.x+=(py*.16-group.rotation.x)*.045;group.position.x+=(px*.14-group.position.x)*.045;renderer.render(scene,camera);}frame=requestAnimationFrame(draw);};
    const start=()=>{if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);};
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else if(frame){cancelAnimationFrame(frame);frame=0;}},{threshold:.05});io.observe(node);
    const move=(e:PointerEvent)=>{const b=node.getBoundingClientRect();px=(e.clientX-b.left)/b.width*2-1;py=(e.clientY-b.top)/b.height*2-1;node.style.setProperty('--scene-x',px*8+'deg');node.style.setProperty('--scene-y',-py*5+'deg');};
    const leave=()=>{px=py=0;node.style.setProperty('--scene-x','0deg');node.style.setProperty('--scene-y','0deg');};
    node.addEventListener('pointermove',move);node.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',start);reduced.addEventListener('change',start);
    cleanup=()=>{if(frame)cancelAnimationFrame(frame);ro.disconnect();io.disconnect();node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',start);reduced.removeEventListener('change',start);rings.forEach(m=>m.material.dispose());ringGeo.dispose();pointsGeo.dispose();pointsMat.dispose();renderer.dispose();canvas.remove();};
   }catch{/* The static cards remain visible if GPU or module initialization fails. */}
  },200);
  return()=>{disposed=true;window.clearTimeout(timer);cleanup();};
 },[]);
 return <div ref={host} className={'creative-scene creative-scene--'+variant} aria-hidden="true">
  <div className="creative-orbit creative-orbit-a"/><div className="creative-orbit creative-orbit-b"/>
  <div className="creative-cards">
   <div className="creative-card creative-card-a"><img src="/samples/1790053283800.webp" alt="" width="180" height="240"/><small>01 · ORIGINAL PHOTO</small></div>
   <div className="creative-card creative-card-c"><img src="/samples/1790572323749.webp" alt="" width="180" height="240"/><small>03 · STYLE EDIT</small></div>
   <div className="creative-card creative-card-b"><img src="/samples/fashion-detail.webp" alt="" width="180" height="280"/><small>02 · PRODUCT STORY</small></div>
  </div><span className="creative-chip creative-chip-top">✦ AI CREATIVE STUDIO</span><span className="creative-chip creative-chip-bottom">✓ FROM PHOTO TO DESIGN</span><span className="creative-caption">IDEAS IN MOTION / HUBSHEET</span>
 </div>
}
export function CreativeReveal(){
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const els=Array.from(document.querySelectorAll<HTMLElement>('.creative-about .about-section, .creative-about .about-contact'));
  if(!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('creative-visible');io.unobserve(e.target);}}),{threshold:.08});
  els.forEach(e=>{e.classList.add('creative-reveal');io.observe(e);});
  return()=>{io.disconnect();els.forEach(e=>e.classList.remove('creative-reveal','creative-visible'));};
 },[]);
 return null;
}
