// Everything on this page is drawn locally, including the cover illustration.
const {sin,cos,PI,hypot} = Math;
const tau=2*PI;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const scale=(a,k)=>a.map(v=>v*k);
const unit=a=>scale(a,1/hypot(...a));
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];

function cover(){
  const canvas=document.querySelector('#weave');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  // Sweep filament strands around a closed spatial curve, then depth-sort the surface.
  const path=t=>[cos(t)+2.05*cos(2*t),sin(t)-2.05*sin(2*t),-1.28*sin(3*t)];
  const rowCount=304, colCount=92;
  const rings=[];
  for(let i=0;i<rowCount;i++){
    const t=i*tau/rowCount, c=path(t);
    const tangent=unit(sub(path(t+.0001),path(t-.0001)));
    const u=unit(cross(tangent,[0,0,1])), v=cross(tangent,u);
    const ring=[];
    for(let j=0;j<colCount;j++){
      const a=j*tau/colCount+2*t+.45*sin(t*3);
      const n=add(scale(u,cos(a)),scale(v,sin(a)));
      const r=(.71+.108*cos(t*3-.4))*(1+.11*cos(3*a+3*t));
      ring.push({p:add(c,scale(n,r)),n});
    }
    rings.push(ring);
  }
  function draw(yaw,pitch){
    const roll=-.43, co=cos(roll), si=sin(roll);
    const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
    function rotate([a,b,c]){
      const x=a*cy+c*sy,z=c*cy-a*sy,y=b*cx-z*sx;
      return [co*x-si*y,si*x+co*y,b*sx+z*cx];
    }
    let top=10,bottom=-10,left=10,right=-10;
    const projected=rings.map(r=>r.map(o=>{
      const [x,y,z]=rotate(o.p), [nx,ny,nz]=rotate(o.n);
      top=Math.min(y,top);bottom=Math.max(y,bottom);
      left=Math.min(x,left);right=Math.max(x,right);
      return {x,y,z,nz,w:Math.max(0,.28-.38*nx-.43*ny+.27*nz)};
    }));
    const ratio=Math.min(510/(right-left),407/(bottom-top));
    const s=canvas.width/560;
    ctx.setTransform(s,0,0,s,0,0);
    ctx.clearRect(0,0,560,470);
    const faces=[];
    for(let i=0;i<rowCount;i++){
      const row=projected[i],next=projected[(i+1)%rowCount];
      for(let j=0;j<colCount;j++){
        const k=(j+1)%colCount;
        const a=row[j],b=next[j],c=next[k],d=row[k];
        if(a.nz+b.nz+c.nz+d.nz<-.19)continue;
        faces.push({i,j,a,b,c,d,z:a.z+b.z+c.z+d.z});
      }
    }
    faces.sort((a,b)=>a.z-b.z);
    ctx.translate(280-ratio*(right+left)/2,235-ratio*(bottom+top)/2);
    ctx.scale(ratio,ratio);
    ctx.lineJoin='round';ctx.lineCap='round';
    const ink='#1642db';
    for(const {a,b,c,d,i,j} of faces){
      const light=Math.min(1,(a.w+b.w+c.w+d.w)/4);
      const shadow=1-light;
      const tint=Math.round(248-72*shadow**2);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
      ctx.strokeStyle=ctx.fillStyle='rgb('+tint+','+(tint+5)+',255)';
      ctx.lineWidth=.48/ratio;ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
      ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);
      ctx.strokeStyle=ink;ctx.globalAlpha=.72+.27*shadow;
      ctx.lineWidth=(.55+.58*shadow)/ratio;ctx.stroke();
      if(i%2===0){
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(d.x,d.y);
        ctx.lineWidth=.53/ratio;ctx.globalAlpha=.25+.42*shadow;ctx.stroke();
      }
      if(i%6===0&&j%4===0){
        ctx.fillStyle=ink;ctx.globalAlpha=.9;ctx.beginPath();
        ctx.arc(a.x,a.y,.83/ratio,0,tau);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
  }
  const resting=[.13,.14];
  draw(...resting);
  // A small pointer-dependent change in perspective, with a static reduced-motion view.
  if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
    let frame=0, aim=resting;
    const update=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(...aim)})};
    canvas.addEventListener('pointermove',e=>{
      const b=canvas.getBoundingClientRect();
      aim=[resting[0]+((e.clientX-b.left)/b.width-.5)*.24,resting[1]+((e.clientY-b.top)/b.height-.5)*.22];update();
    });
    canvas.addEventListener('pointerleave',()=>{aim=resting;update()});
  }
}

// Schematic drawings for the two research projects. The expandable table contains the measurements.
function drawAttention(){
  const blue='#284de0', mid='#8ca6f5';
  let s='';
  const line=(d,stroke,w,opacity=1)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+opacity+'" fill="none"/>';
  const labels=['Query','Attention heads','Passages'];
  const col=[56,215,379], rows=[[4,33],[14,12.6],[6,30]];
  const y=(c,i)=>125+(i-(rows[c][0]-1)/2)*rows[c][1];
  for(let i=0;i<14;i++){
    for(let j=0;j<4;j++)s+=line('M65 '+y(0,j)+' C128 '+y(0,j)+' 147 '+y(1,i)+' 215 '+y(1,i),mid,.78,.65);
    for(let j=0;j<6;j++)s+=line('M215 '+y(1,i)+' C285 '+y(1,i)+' 300 '+y(2,j)+' 363 '+y(2,j),mid,.7,.5);
  }
  for(const [a,b,c] of [[0,2,1],[1,8,1],[2,5,4],[3,12,4],[2,11,1],[0,4,4],[1,6,1],[3,7,4]]){
    s+=line('M65 '+y(0,a)+' C128 '+y(0,a)+' 147 '+y(1,b)+' 215 '+y(1,b)+' S300 '+y(2,c)+' 363 '+y(2,c),blue,1.58,.95);
  }
  for(let c=0;c<3;c++){
    for(let i=0;i<rows[c][0];i++){
      const high=c===0||c===1&&[2,8,5,12,11,4,6,7].includes(i)||c===2&&[1,4].includes(i);
      if(c===1)s+='<circle cx="215" cy="'+y(c,i)+'" r="4.25" fill="'+(high?blue:'#eff4ff')+'" stroke="'+(high?blue:mid)+'" stroke-width="1.45"/>';
      else {
        const w=c===0?22:34,x=col[c]-w/2;
        s+='<rect x="'+x+'" y="'+(y(c,i)-8)+'" width="'+w+'" height="16" rx="3.3" stroke="'+(high?blue:mid)+'" stroke-width="1.3" fill="'+(high?blue:'#f8faff')+'"/>';
        for(let k=0;k<2;k++)s+=line('M'+(x+4.5)+' '+(y(c,i)-2+k*4)+'h'+(w-9-k*4),high?'#fff':mid,1.15);
      }
    }
    s+='<text x="'+col[c]+'" y="232" style="font:14px Helvetica,Arial,sans-serif;fill:#33477c" text-anchor="middle">'+labels[c]+'</text>';
  }
  document.querySelector('#attention').innerHTML=s;
}
function drawGraph(){
  let s='',nodes=[],seed=39;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  for(const [x,y,r] of [[96,115,72],[332,123,76],[207,87,46],[227,173,44]]){
    for(let j=0;j<r*.42;j++){
      const t=j*2.39996, d=Math.sqrt((j+.2)/(r*.42))*r;
      nodes.push([x+d*cos(t)+rand()*8,y+d*sin(t)+rand()*8]);
    }
  }
  const path=[[56,117],[107,149],[152,114],[209,89],[251,120],[305,105],[350,153],[394,110]];
  const all=nodes.concat(path);
  const pts=a=>a.join(',');
  all.forEach((p,i)=>{
    const near=all.map((q,j)=>[j,hypot(q[0]-p[0],q[1]-p[1])]).filter(v=>v[0]!==i).sort((a,b)=>a[1]-b[1]).slice(0,5);
    for(const [j] of near)if(j>i)s+='<path d="M'+pts(p)+'L'+pts(all[j])+'" stroke="#8ebfbd" stroke-width=".92" fill="none"/>';
  });
  const point=([x,y],r,fill,stroke,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  for(const p of nodes)s+=point(p,2+rand()*2.5,'#f3fcfb','#599c9d',1.25);
  s+='<path d="M'+path.map(pts).join('L')+'" fill="none" stroke="#075759" stroke-width="2.3" stroke-linejoin="round"/>';
  path.forEach((p,i)=>{
    if([0,3,7].includes(i))s+=point(p,13,'#0b88792b','none',0);
    s+=point(p,i===3?8:6,'#146e69','#f3fcfb',1.7);
  });
  document.querySelector('#bridge').innerHTML=s;
}

for(const button of document.querySelectorAll('button[aria-controls]')){
  button.addEventListener('click',()=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
  });
}
drawAttention();drawGraph();cover();
