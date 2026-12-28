import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas as ThreeCanvas } from '@react-three/fiber';
import { OrbitControls, Grid, ContactShadows } from '@react-three/drei';
import Matter from 'matter-js';
import { Plus, Trash2, RotateCw, Play, Pause, RotateCcw, Save, Download, Layers3, Wrench, Mountain, Cable, CircleDot, Box, Gauge, Weight, Ruler, MousePointer2, ChevronDown, Eye, Settings2 } from 'lucide-react';

const MATERIALS = [
 {id:'board',name:'木板',group:'木材',w:150,h:22,color:'#c58a4b',mass:1.8},
 {id:'beam',name:'木條',group:'木材',w:120,h:14,color:'#9c6636',mass:.8},
 {id:'plywood',name:'厚木板',group:'木材',w:110,h:30,color:'#d5a66d',mass:2.5},
 {id:'wheel',name:'固定車輪',group:'輪組',w:34,h:34,color:'#303b46',mass:.35},
 {id:'caster',name:'萬向輪',group:'輪組',w:38,h:42,color:'#64798b',mass:.5},
 {id:'axle',name:'輪軸',group:'輪組',w:90,h:8,color:'#a9b5c1',mass:.25},
 {id:'rope',name:'繩子／吊索',group:'連接件',w:100,h:6,color:'#d9bd83',mass:.1},
 {id:'screw',name:'螺絲',group:'連接件',w:18,h:8,color:'#aeb8c2',mass:.04},
 {id:'bracket',name:'L 型支架',group:'連接件',w:36,h:36,color:'#718394',mass:.2},
 {id:'spring',name:'彈簧',group:'機構',w:44,h:16,color:'#8fa4b7',mass:.2},
 {id:'platform',name:'懸空平台',group:'結構',w:130,h:18,color:'#b7834c',mass:1.4},
 {id:'support',name:'三角支撐架',group:'結構',w:70,h:70,color:'#a87948',mass:1.1},
 {id:'ramp',name:'坡道',group:'賽道',w:150,h:18,color:'#8d9eae',mass:2},
 {id:'wall',name:'障礙牆',group:'賽道',w:24,h:90,color:'#66788a',mass:3},
 {id:'bumper',name:'減速塊',group:'賽道',w:64,h:18,color:'#d58b54',mass:.7}
];
const uid=()=>Math.random().toString(36).slice(2,9);
const starter=[
 {id:'a',type:'board',x:390,y:280,angle:0},{id:'b',type:'beam',x:390,y:250,angle:0},
 {id:'c',type:'wheel',x:330,y:310,angle:0},{id:'d',type:'wheel',x:450,y:310,angle:0},
 {id:'e',type:'axle',x:390,y:310,angle:0}
];
function Part3D({part,selected,onClick}){const m=MATERIALS.find(x=>x.id===part.type)||MATERIALS[0];const wheel=['wheel','caster'].includes(part.type);return <mesh position={[(part.x-400)/55,0.25,(part.y-260)/55]} rotation={[0,-part.angle*Math.PI/180,0]} onClick={e=>{e.stopPropagation();onClick();}} castShadow><boxGeometry args={[m.w/55,wheel?.16:.12,m.h/55]}/><meshStandardMaterial color={selected?'#f3b64b':m.color} metalness={wheel?.55:.15} roughness={.7}/></mesh>}
function Scene3D({parts,selected,setSelected}){return <ThreeCanvas camera={{position:[0,7,11],fov:45}} shadows><color attach="background" args={['#17232f']}/><ambientLight intensity={.8}/><directionalLight position={[5,9,5]} intensity={2} castShadow/><Grid args={[20,20]} cellColor="#3b4a59" sectionColor="#607080" fadeDistance={25}/>{parts.map(p=><Part3D key={p.id} part={p} selected={selected===p.id} onClick={()=>setSelected(p.id)}/>)}<ContactShadows position={[0,-.02,0]} opacity={.35} scale={20}/><OrbitControls makeDefault/></ThreeCanvas>}
export default function App(){
 const [parts,setParts]=useState(starter),[selected,setSelected]=useState('a'),[mode,setMode]=useState('2d'),[tab,setTab]=useState('materials');
 const [running,setRunning]=useState(false),[speed,setSpeed]=useState(1),[gravity,setGravity]=useState(1),[friction,setFriction]=useState(.6),[load,setLoad]=useState(2);
 const [obstacles,setObstacles]=useState([{id:'o1',type:'ramp',x:250,y:440,angle:-18},{id:'o2',type:'wall',x:560,y:390,angle:0}]);
 const [obstacleType,setObstacleType]=useState('ramp'),[slope,setSlope]=useState(18),[obstacleHeight,setObstacleHeight]=useState(90),[showGrid,setShowGrid]=useState(true);
 const [notice,setNotice]=useState('拖曳材料到工作台，開始設計你的車輛與工程結構。');
 const svgRef=useRef(null),dragRef=useRef(null),engineRef=useRef(null),rafRef=useRef(null);
 const all=[...parts,...obstacles];
 const selectedPart=all.find(p=>p.id===selected);
 const totalMass=parts.reduce((s,p)=>s+(MATERIALS.find(m=>m.id===p.type)?.mass||0),0)+load;
 const materialCount=parts.length;
 useEffect(()=>{if(!running){if(rafRef.current)cancelAnimationFrame(rafRef.current);return;}
   const engine=Matter.Engine.create();engine.gravity.y=gravity;engineRef.current=engine;
   const ground=Matter.Bodies.rectangle(400,490,800,20,{isStatic:true});
   const bodies=parts.map(p=>{const m=MATERIALS.find(x=>x.id===p.type)||MATERIALS[0];return Matter.Bodies.rectangle(p.x,p.y,m.w,m.h,{angle:p.angle*Math.PI/180,friction, density:Math.max(.0002,m.mass/1000),restitution:.08});});
   const obstacleBodies=obstacles.map(p=>{const m=MATERIALS.find(x=>x.id===p.type)||MATERIALS[0];return Matter.Bodies.rectangle(p.x,p.y,m.w,m.h,{isStatic:true,angle:p.angle*Math.PI/180});});
   Matter.Composite.add(engine.world,[ground,...bodies,...obstacleBodies]);
   let last=0;const tick=(t)=>{if(t-last>16){Matter.Engine.update(engine,16*speed);last=t;setParts(prev=>prev.map((p,i)=>({...p,x:bodies[i].position.x,y:bodies[i].position.y,angle:bodies[i].angle*180/Math.PI})));}rafRef.current=requestAnimationFrame(tick);};
   rafRef.current=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(rafRef.current);Matter.Engine.clear(engine);};
 },[running]);
 useEffect(()=>{const onKey=e=>{if((e.key==='Delete'||e.key==='Backspace')&&selected){setParts(p=>p.filter(x=>x.id!==selected));setObstacles(p=>p.filter(x=>x.id!==selected));setSelected(null);}if(e.key==='r'||e.key==='R')rotateSelected();};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[selected]);
 const addPart=(type,target='part')=>{const m=MATERIALS.find(x=>x.id===type);const p={id:uid(),type,x:400+Math.random()*30-15,y:260+Math.random()*30-15,angle:0};if(target==='obstacle'){setObstacles(v=>[...v,p]);setSelected(p.id);}else{setParts(v=>[...v,p]);setSelected(p.id);}setNotice('已新增 '+m.name+'，可在工作台拖曳及旋轉。');};
 const rotateSelected=()=>{const fn=a=>a.map(p=>p.id===selected?{...p,angle:(p.angle+15)%360}:p);setParts(fn);setObstacles(fn);};
 const removeSelected=()=>{setParts(v=>v.filter(p=>p.id!==selected));setObstacles(v=>v.filter(p=>p.id!==selected));setSelected(null);};
 const point=e=>{const r=svgRef.current.getBoundingClientRect();return{x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*500/r.height};};
 const startDrag=(e,p)=>{e.preventDefault();setSelected(p.id);dragRef.current={id:p.id,...point(e)};e.currentTarget.setPointerCapture?.(e.pointerId);};
 const moveDrag=e=>{if(!dragRef.current)return;const q=point(e),dx=q.x-dragRef.current.x,dy=q.y-dragRef.current.y;const id=dragRef.current.id;const upd=a=>a.map(p=>p.id===id?{...p,x:p.x+dx,y:p.y+dy}:p);setParts(upd);setObstacles(upd);dragRef.current={id,...q};};
 const endDrag=()=>{dragRef.current=null;};
 const save=()=>{localStorage.setItem('diy-workshop-project',JSON.stringify({parts,obstacles,load,gravity,friction}));setNotice('設計已儲存在這台裝置。');};
 const loadProject=()=>{try{const d=JSON.parse(localStorage.getItem('diy-workshop-project'));if(d){setParts(d.parts||[]);setObstacles(d.obstacles||[]);setLoad(d.load||0);setNotice('已載入設計。');}}catch{setNotice('讀取失敗，找不到有效的設計檔。');}};
 const exportPlan=()=>{const data={project:'DIY 車輛工坊',parts:parts.map(p=>({name:MATERIALS.find(m=>m.id===p.type)?.name,x:Math.round(p.x),y:Math.round(p.y),angle:p.angle})),obstacles,load,estimatedMass:totalMass};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='DIY-Car-Workshop-design.json';a.click();URL.revokeObjectURL(a.href);};
 const categories=[...new Set(MATERIALS.map(m=>m.group))];
 const renderPart=(p)=>{const m=MATERIALS.find(x=>x.id===p.type)||MATERIALS[0],wheel=['wheel','caster'].includes(p.type);return <g key={p.id} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`} onPointerDown={e=>startDrag(e,p)} style={{cursor:'grab'}}>{wheel?<><circle r={m.w/2} fill={m.color} stroke={selected===p.id?'#f4bd57':'#9cabb8'} strokeWidth="4"/><circle r="7" fill="#aab6c1"/></>:<rect x={-m.w/2} y={-m.h/2} width={m.w} height={m.h} rx={p.type==='rope'?3:2} fill={m.color} stroke={selected===p.id?'#ffc65b':'#263746'} strokeWidth={selected===p.id?4:1.5}/ >}{selected===p.id&&<circle r="7" cy={-m.h/2-12} fill="#ffc65b" stroke="#18232d" strokeWidth="2"/>}</g>};
 return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-icon"><Wrench size={21}/></div><div><b>DIY 車輛工坊</b><small>ENGINEERING SANDBOX · v1.0</small></div></div><div className="top-actions"><span className="save-state">本機工作區</span><button className="icon-btn" onClick={save} title="儲存"><Save size={17}/></button><button className="icon-btn" onClick={exportPlan} title="匯出設計"><Download size={17}/></button></div></header>
 <main className="layout"><aside className="sidebar"><div className="side-tabs"><button className={tab==='materials'?'active':''} onClick={()=>setTab('materials')}><Layers3 size={16}/>材料</button><button className={tab==='obstacles'?'active':''} onClick={()=>setTab('obstacles')}><Mountain size={16}/>障礙</button></div>
 {tab==='materials'?<><div className="section-heading"><div><b>材料倉庫</b><small>選擇零件加入工作台</small></div><span className="count">{MATERIALS.length}</span></div>{categories.map(cat=><section className="material-group" key={cat}><h4>{cat}</h4><div className="material-grid">{MATERIALS.filter(m=>m.group===cat).map(m=><button className="material-card" key={m.id} onClick={()=>addPart(m.id)}><span className="material-preview" style={{'--part-color':m.color}}>{m.id==='wheel'||m.id==='caster'?<CircleDot size={25}/>:m.id==='rope'?<Cable size={24}/>:m.id==='support'?<Mountain size={24}/>:<Box size={24}/>}</span><b>{m.name}</b><small>{m.mass} kg / 件</small><span className="add-dot"><Plus size={13}/></span></button>)}</div></section>)}</>:<><div className="section-heading"><div><b>障礙物編輯器</b><small>建立專屬測試跑道</small></div></div><label className="field-label">障礙物類型</label><select value={obstacleType} onChange={e=>setObstacleType(e.target.value)}>{['ramp','wall','bumper','platform','support'].map(t=><option value={t} key={t}>{MATERIALS.find(m=>m.id===t).name}</option>)}</select><label className="field-label">坡度角度 <b>{slope}°</b></label><input type="range" min="-60" max="60" value={slope} onChange={e=>setSlope(+e.target.value)}/><label className="field-label">障礙高度 <b>{obstacleHeight} px</b></label><input type="range" min="20" max="220" value={obstacleHeight} onChange={e=>setObstacleHeight(+e.target.value)}/><button className="primary wide" onClick={()=>{const m=MATERIALS.find(x=>x.id===obstacleType);const p={id:uid(),type:obstacleType,x:560,y:420-obstacleHeight/2,angle:obstacleType==='ramp'?slope:0};setObstacles(v=>[...v,p]);setSelected(p.id);setNotice('已新增自訂障礙物。');}}><Plus size={16}/>新增障礙物</button><p className="hint">新增後可直接在工作台拖曳位置，選取後可每次旋轉 15°。</p></>}
 <div className="sidebar-bottom"><div className="tip"><b>工程提示</b><p>懸空平台請使用木條或三角支架支撐；吊索與螺絲可作為連接件。模擬結果不等同真實承重認證。</p></div><button className="secondary wide" onClick={loadProject}>載入本機設計</button></div></aside>
 <section className="workspace"><div className="workspace-head"><div><b>設計工作台</b><small>拖曳零件自由配置 · 點選零件可編輯</small></div><div className="mode-switch"><button className={mode==='2d'?'selected':''} onClick={()=>setMode('2d')}>2D 平面</button><button className={mode==='3d'?'selected':''} onClick={()=>setMode('3d')}>3D 立體</button></div></div>
 <div className="canvas-wrap">{mode==='2d'?<svg ref={svgRef} viewBox="0 0 800 500" className="editor-svg" onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>{showGrid&&<defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M 25 0 L 0 0 0 25" fill="none" stroke="#354553" strokeWidth=".8"/></pattern></defs>}{showGrid&&<rect width="800" height="500" fill="url(#grid)"/>}<path d="M0 475 H800" stroke="#718494" strokeWidth="3" strokeDasharray="8 6"/><text x="18" y="25" fill="#8193a2" fontSize="12">俯視／側視設計平面 · 單位：模擬像素</text>{obstacles.map(renderPart)}{parts.map(renderPart)}</svg>:<Scene3D parts={all} selected={selected} setSelected={setSelected}/>}</div>
 <div className="canvas-toolbar"><button onClick={rotateSelected} disabled={!selectedPart}><RotateCw size={15}/>旋轉 15°</button><button onClick={removeSelected} disabled={!selectedPart}><Trash2 size={15}/>刪除零件</button><button onClick={()=>setShowGrid(v=>!v)}><Eye size={15}/>{showGrid?'隱藏格線':'顯示格線'}</button><span className="spacer"/><span>零件 {materialCount} 件 · 障礙 {obstacles.length} 個</span></div>
 <div className="notice"><MousePointer2 size={15}/>{notice}</div>
 <div className="test-panel"><div className="panel-title"><div><b><Gauge size={17}/>物理測試控制台</b><small>2D 剛體重力與碰撞模擬</small></div><div className="run-actions"><button className="secondary" onClick={()=>setParts(starter)}><RotateCcw size={15}/>重置車輛</button><button className={running?'danger':'primary'} onClick={()=>setRunning(v=>!v)}>{running?<><Pause size={15}/>暫停</>:<><Play size={15}/>開始模擬</>}</button></div></div>
 <div className="metrics"><div><Weight size={16}/><span>總估算重量</span><b>{totalMass.toFixed(2)} kg</b></div><div><Ruler size={16}/><span>零件數量</span><b>{materialCount} 件</b></div><div><Gauge size={16}/><span>模擬速度</span><b>{speed.toFixed(1)}×</b></div></div>
 <div className="controls-grid"><label>重力 <b>{gravity.toFixed(1)} g</b><input type="range" min="0" max="2" step=".1" value={gravity} onChange={e=>setGravity(+e.target.value)}/></label><label>摩擦係數 <b>{friction.toFixed(2)}</b><input type="range" min="0" max="1" step=".05" value={friction} onChange={e=>setFriction(+e.target.value)}/></label><label>模擬速度 <b>{speed.toFixed(1)}×</b><input type="range" min=".2" max="2" step=".1" value={speed} onChange={e=>setSpeed(+e.target.value)}/></label><label>額外載重 <b>{load.toFixed(1)} kg</b><input type="range" min="0" max="20" step=".5" value={load} onChange={e=>setLoad(+e.target.value)}/></label></div>
 <p className="simulation-note">目前提供重力、剛體碰撞、摩擦與坡面接觸的基礎 2D 模擬。3D 模式目前為立體結構檢視；懸吊、輪軸連桿與真實材料強度尚未納入計算。</p></div>
 </section><aside className="inspector"><div className="section-heading"><div><b>屬性檢查器</b><small>所選物件設定</small></div><Settings2 size={18}/></div>{selectedPart?(()=>{const m=MATERIALS.find(x=>x.id===selectedPart.type);return <><div className="selected-preview" style={{'--part-color':m.color}}><Box size={34}/></div><h3>{m.name}</h3><div className="property"><span>位置 X</span><b>{Math.round(selectedPart.x)}</b></div><div className="property"><span>位置 Y</span><b>{Math.round(selectedPart.y)}</b></div><div className="property"><span>旋轉角度</span><b>{Math.round(selectedPart.angle)}°</b></div><div className="property"><span>估算重量</span><b>{m.mass} kg</b></div><button className="secondary wide" onClick={rotateSelected}><RotateCw size={15}/>旋轉物件</button><button className="danger-outline wide" onClick={removeSelected}><Trash2 size={15}/>刪除物件</button></>:<div className="empty-inspector"><MousePointer2 size={28}/><p>選取工作台上的零件<br/>即可查看物件屬性。</p></div>})():<div className="empty-inspector"><MousePointer2 size={28}/><p>選取工作台上的零件<br/>即可查看物件屬性。</p></div>}
 <div className="sidebar-bottom"><button className="secondary wide" onClick={save}><Save size={15}/>儲存設計</button><button className="secondary wide" onClick={exportPlan}><Download size={15}/>匯出材料清單</button></div></aside></main><footer>DIY CAR WORKSHOP <span>工程模擬僅供設計參考，實際製作前請檢查結構、固定方式與安全載重。</span></footer></div>;
}