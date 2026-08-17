import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ════════════════════════════════════════════════════════════
   PALETTES
════════════════════════════════════════════════════════════ */
const PALETTES = {
  warm:  { wall:'#F5F2ED', ceil:'#FAF8F4', floor:'#C8A87A', slat:'#B5905A', trim:'#3D2B1F', sofa:'#E8DFD0', chair:'#DDD0BC', tvunit:'#3D2B1F', accent:'#D4AA70', curtain:'#F0EDE8', marble:'#E8E5DE', foliage:'#4A7A3A' },
  cool:  { wall:'#EEF3F8', ceil:'#F5F8FC', floor:'#9ABCD4', slat:'#7AAABB', trim:'#1C4A68', sofa:'#D5E8F2', chair:'#C8DCE8', tvunit:'#1C4A68', accent:'#6BAED6', curtain:'#E8F2FC', marble:'#E0ECF5', foliage:'#4A7A6A' },
  green: { wall:'#EFF5EF', ceil:'#F5F8F5', floor:'#8FA87A', slat:'#6B8F5E', trim:'#2A4F35', sofa:'#D0E8D4', chair:'#C4DCC8', tvunit:'#2A4F35', accent:'#6AAF6A', curtain:'#E8F2EA', marble:'#E0EDE0', foliage:'#3A6A2A' },
  mono:  { wall:'#F0F0F0', ceil:'#F8F8F8', floor:'#B0A090', slat:'#808080', trim:'#222222', sofa:'#D8D8D8', chair:'#CCCCCC', tvunit:'#222222', accent:'#999999', curtain:'#EEEEEE', marble:'#E4E4E4', foliage:'#505050' },
  royal: { wall:'#FAF5E8', ceil:'#FFFCF0', floor:'#C9A018', slat:'#BF9520', trim:'#3A2800', sofa:'#F0E6C0', chair:'#E8DCA8', tvunit:'#3A2800', accent:'#D4AF37', curtain:'#F5EDCC', marble:'#F5F0E0', foliage:'#4A7A2A' },
};

/* ════════════════════════════════════════════════════════════
   ROOM CONSTANTS
════════════════════════════════════════════════════════════ */
const W=6.0, D=5.0, H=2.8, FC=2.52, HW=3.0, HD=2.5;

/* ════════════════════════════════════════════════════════════
   EDITOR META
════════════════════════════════════════════════════════════ */
const ROOM_EDITOR_SECTIONS = [
  { id:'layout',    label:'Layout',          icon:'⊞' },
  { id:'walls',     label:'Walls',           icon:'▬' },
  { id:'floor',     label:'Floor',           icon:'◼' },
  { id:'ceiling',   label:'Ceiling',         icon:'▭' },
  { id:'doors',     label:'Doors & Windows', icon:'🚪' },
  { id:'furniture', label:'Furniture',       icon:'🛋️' },
  { id:'decor',     label:'Decor',           icon:'🖼️' },
  { id:'lighting',  label:'Lighting',        icon:'☀️' },
  { id:'materials', label:'Materials',       icon:'🎨' },
  { id:'plants',    label:'Plants',          icon:'🌿' },
];
const VIEW_MODES = [
  { id:'360',          label:'360° View',     icon:'○' },
  { id:'top',          label:'Top View (3D)', icon:'⊙' },
  { id:'walkthrough',  label:'Walkthrough',   icon:'⚡' },
];
const CAM_PRESETS = {
  front: { pos:[0,    1.65,  2.0],  yaw: Math.PI,     pitch: -0.05 },
  right: { pos:[2.4,  1.65,  0],    yaw: -Math.PI/2,  pitch: -0.05 },
  back:  { pos:[0,    1.65, -2.1],  yaw: 0,            pitch: -0.05 },
  left:  { pos:[-2.4, 1.65,  0],    yaw: Math.PI/2,   pitch: -0.05 },
  top:   { pos:[0,    4.2,   0.5],  yaw: Math.PI,     pitch: -1.3  },
};
const VIEW_ANGLES = [
  { id:'front', label:'Front View',  grad:'linear-gradient(135deg,#D4B8A0 20%,#F5F2ED 80%)' },
  { id:'right', label:'Right View',  grad:'linear-gradient(135deg,#C0A890 20%,#EDE8E0 80%)' },
  { id:'back',  label:'Back View',   grad:'linear-gradient(135deg,#B89A78 20%,#E8E2D8 80%)' },
  { id:'left',  label:'Left View',   grad:'linear-gradient(135deg,#C8B090 20%,#F0EBE3 80%)' },
  { id:'top',   label:'Top View',    grad:'linear-gradient(135deg,#E0D8CC 20%,#F8F5F0 80%)' },
];
const WALL_COLORS = [
  { hex:'#F5F2ED', label:'Off White' }, { hex:'#EDE8E0', label:'Warm Beige' },
  { hex:'#EEEEEE', label:'Lt Gray'  }, { hex:'#EFF5EF', label:'Sage'       },
  { hex:'#EEF3F8', label:'Dusty Blue'}, { hex:'#FFFFFF', label:'Pure White' },
];
const FLOOR_MATS_LIST = [
  { id:'light-oak',   label:'Light Oak',    color:'#C8A87A' },
  { id:'dark-walnut', label:'Dark Walnut',  color:'#6B3F1A' },
  { id:'marble',      label:'Marble',       color:'#E8E5DE' },
  { id:'tile',        label:'Light Tile',   color:'#C8C0B0' },
  { id:'carpet',      label:'Carpet',       color:'#8A7070' },
];
const CEIL_COLORS = [
  { hex:'#FFFFFF', label:'Pure White' }, { hex:'#FAFAF7', label:'Off White' }, { hex:'#FFF8F0', label:'Warm Cream' },
];
const SOFA_OPTS = [
  { id:'beige',    label:'Beige Fabric', color:'#E8DFD0' },
  { id:'gray',     label:'Gray Fabric',  color:'#B0B5BC' },
  { id:'navy',     label:'Navy',         color:'#2C3E6A' },
  { id:'olive',    label:'Olive',        color:'#5A7A5A' },
  { id:'rust',     label:'Rust',         color:'#C07040' },
];
const PALETTE_OPTS = [
  { id:'warm',  label:'Warm Earthy', color:'#C8A87A' },
  { id:'cool',  label:'Cool Blue',   color:'#9ABCD4' },
  { id:'green', label:'Natural',     color:'#8FA87A' },
  { id:'mono',  label:'Monochrome',  color:'#A0A090' },
  { id:'royal', label:'Royal Gold',  color:'#C9A018' },
];
const FLOOR_COLOR_MAP = {
  'light-oak':'#C8A87A', 'dark-walnut':'#6B3F1A', marble:'#E8E5DE', tile:'#C8C0B0', carpet:'#8A7070'
};
const RUG_OPTS = [
  { id:'beige', label:'Beige', color:'#DDD5C0' }, { id:'gray', label:'Gray', color:'#B0B0B0' },
  { id:'terra', label:'Terracotta', color:'#C4705A' }, { id:'blue', label:'Blue', color:'#6A8AB0' },
];
const CATALOGS = {
  living: [
    { id:'sofa', label:'Sofa', emoji:'🛋️' }, { id:'coffee', label:'Coffee Table', emoji:'☕' },
    { id:'armchair', label:'Armchair', emoji:'🪑' }, { id:'tv-unit', label:'TV Unit', emoji:'📺' },
    { id:'bookshelf', label:'Bookshelf', emoji:'📚' }, { id:'plant', label:'Plant', emoji:'🌿' },
    { id:'lamp', label:'Floor Lamp', emoji:'💡' }, { id:'fan', label:'Ceiling Fan', emoji:'🌀' },
  ],
  bedroom: [
    { id:'bed', label:'Bed', emoji:'🛏️' }, { id:'wardrobe', label:'Wardrobe', emoji:'🚪' },
    { id:'nightstand', label:'Nightstand', emoji:'🕯️' }, { id:'lamp', label:'Floor Lamp', emoji:'💡' },
    { id:'fan', label:'Ceiling Fan', emoji:'🌀' }, { id:'plant', label:'Plant', emoji:'🌿' },
  ],
  dining: [
    { id:'dining-table', label:'Dining Set', emoji:'🍽️' }, { id:'bookshelf', label:'Cabinet', emoji:'🗄️' },
    { id:'plant', label:'Plant', emoji:'🌿' }, { id:'lamp', label:'Floor Lamp', emoji:'💡' },
  ],
  study: [
    { id:'study-table', label:'Study Desk', emoji:'🖥️' }, { id:'bookshelf', label:'Bookshelf', emoji:'📚' },
    { id:'lamp', label:'Floor Lamp', emoji:'💡' }, { id:'armchair', label:'Chair', emoji:'🪑' },
    { id:'plant', label:'Plant', emoji:'🌿' },
  ],
};

/* ════════════════════════════════════════════════════════════
   INSIDE-ROOM CAMERA CONTROLS  (with controlRef)
════════════════════════════════════════════════════════════ */
function InsideCameraControls({ enabled, controlRef }) {
  const { camera, gl } = useThree();
  const s = useRef({ drag:false, lx:0, ly:0, yaw: Math.PI, pitch: -0.05 });

  useEffect(() => {
    camera.fov  = 72; camera.near = 0.05; camera.far = 80;
    camera.position.set(0, 1.65, 2.0);
    camera.updateProjectionMatrix();

    function applyRot() {
      camera.quaternion.setFromEuler(new THREE.Euler(s.current.pitch, s.current.yaw, 0, 'YXZ'));
    }
    applyRot();

    if (controlRef) {
      controlRef.current = {
        jumpTo: ({ pos, yaw, pitch }) => {
          camera.position.set(...pos);
          s.current.yaw = yaw; s.current.pitch = pitch;
          applyRot();
        },
        nudge: ({ forward=0, right=0 }) => {
          const sin = Math.sin(s.current.yaw), cos = Math.cos(s.current.yaw);
          const st = 0.28;
          const nx = camera.position.x - sin*forward*st + cos*right*st;
          const nz = camera.position.z - cos*forward*st - sin*right*st;
          camera.position.x = Math.max(-2.6, Math.min(2.6, nx));
          camera.position.z = Math.max(-2.2, Math.min(2.2, nz));
        },
      };
    }

    function cx(e) { return e.clientX ?? e.touches?.[0]?.clientX ?? s.current.lx; }
    function cy(e) { return e.clientY ?? e.touches?.[0]?.clientY ?? s.current.ly; }
    function onDown(e) { s.current.drag=true; s.current.lx=cx(e); s.current.ly=cy(e); }
    function onMove(e) {
      if (!s.current.drag || !enabled) return;
      s.current.yaw   -= (cx(e)-s.current.lx)*0.005;
      s.current.pitch -= (cy(e)-s.current.ly)*0.004;
      s.current.pitch  = Math.max(-1.3, Math.min(1.3, s.current.pitch));
      s.current.lx=cx(e); s.current.ly=cy(e);
      applyRot();
    }
    function onUp() { s.current.drag=false; }
    function onWheel(e) {
      if (!enabled) return; e.preventDefault();
      const dir=new THREE.Vector3(); camera.getWorldDirection(dir); dir.y=0; dir.normalize();
      const np=camera.position.clone().addScaledVector(dir,-e.deltaY*0.008);
      np.x=Math.max(-2.6,Math.min(2.6,np.x)); np.y=1.65; np.z=Math.max(-2.2,Math.min(2.2,np.z));
      camera.position.copy(np);
    }
    const el=gl.domElement;
    el.addEventListener('mousedown',onDown); el.addEventListener('touchstart',onDown,{passive:true});
    window.addEventListener('mousemove',onMove); window.addEventListener('touchmove',onMove);
    window.addEventListener('mouseup',onUp); window.addEventListener('touchend',onUp);
    el.addEventListener('wheel',onWheel,{passive:false});
    return()=>{
      el.removeEventListener('mousedown',onDown); el.removeEventListener('touchstart',onDown);
      window.removeEventListener('mousemove',onMove); window.removeEventListener('touchmove',onMove);
      window.removeEventListener('mouseup',onUp); window.removeEventListener('touchend',onUp);
      el.removeEventListener('wheel',onWheel);
    };
  },[camera,gl,enabled,controlRef]);
  return null;
}

/* ════════════════════════════════════════════════════════════
   SELECTION BOX
════════════════════════════════════════════════════════════ */
function SelBox({w,h,d}){
  return <mesh><boxGeometry args={[w,h,d]}/><meshBasicMaterial color="#22DD66" transparent opacity={0.13} depthWrite={false}/></mesh>;
}

/* ════════════════════════════════════════════════════════════
   ROOM SHELL  (accepts color overrides)
════════════════════════════════════════════════════════════ */
function RoomShell({ c, wallColor, floorColor, ceilColor }) {
  const wc = wallColor || c.wall;
  const fc = floorColor || c.floor;
  const cc = ceilColor  || c.ceil;

  return (
    <group>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[W,D]}/><meshStandardMaterial color={fc} roughness={0.62} metalness={0.04}/>
      </mesh>
      {Array.from({length:Math.ceil(D/0.6)},(_,i)=>(
        <mesh key={`px${i}`} rotation={[-Math.PI/2,0,0]} position={[0,0.001,-HD+0.3+i*0.6]}>
          <planeGeometry args={[W,0.012]}/><meshBasicMaterial color="#000" transparent opacity={0.07} depthWrite={false}/>
        </mesh>
      ))}
      {Array.from({length:Math.ceil(W/0.4)},(_,i)=>(
        <mesh key={`pz${i}`} rotation={[-Math.PI/2,0,Math.PI/2]} position={[-HW+0.2+i*0.4,0.001,0]}>
          <planeGeometry args={[D,0.012]}/><meshBasicMaterial color="#000" transparent opacity={0.07} depthWrite={false}/>
        </mesh>
      ))}
      {/* Walls */}
      <mesh receiveShadow position={[0,H/2,-HD]}><planeGeometry args={[W,H]}/><meshStandardMaterial color={wc} roughness={0.92}/></mesh>
      <mesh receiveShadow position={[-HW,H/2,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[D,H]}/><meshStandardMaterial color={wc} roughness={0.92}/></mesh>
      <mesh receiveShadow position={[HW,H/2,0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[D,H]}/><meshStandardMaterial color={wc} roughness={0.92}/></mesh>
      {/* Ceiling */}
      <mesh position={[0,H,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[W,D]}/><meshStandardMaterial color={cc} roughness={0.95}/></mesh>
      <mesh receiveShadow position={[0,FC,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[W-0.28,D-0.28]}/><meshStandardMaterial color={cc} roughness={0.95}/></mesh>
      {/* Cove borders */}
      <mesh position={[0,FC,-HD+0.14]}><boxGeometry args={[W,0.04,0.28]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      <mesh position={[0,FC, HD-0.14]}><boxGeometry args={[W,0.04,0.28]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      <mesh position={[-HW+0.14,FC,0]}><boxGeometry args={[0.28,0.04,D]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      <mesh position={[ HW-0.14,FC,0]}><boxGeometry args={[0.28,0.04,D]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      {/* Cove sides */}
      <mesh position={[0,(H+FC)/2,-HD+0.01]}><boxGeometry args={[W,H-FC,0.02]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      <mesh position={[-HW+0.01,(H+FC)/2,0]} rotation={[0,Math.PI/2,0]}><boxGeometry args={[D,H-FC,0.02]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      <mesh position={[ HW-0.01,(H+FC)/2,0]} rotation={[0,-Math.PI/2,0]}><boxGeometry args={[D,H-FC,0.02]}/><meshStandardMaterial color={cc} roughness={0.9}/></mesh>
      {/* Cove lights */}
      <pointLight position={[0,FC+0.08,-HD+0.25]} intensity={2.5} color="#FFD060" distance={7} decay={1.5}/>
      <pointLight position={[0,FC+0.08, HD-0.25]} intensity={2.5} color="#FFD060" distance={7} decay={1.5}/>
      <pointLight position={[-HW+0.25,FC+0.08,0]} intensity={2.2} color="#FFC840" distance={6} decay={1.5}/>
      <pointLight position={[ HW-0.25,FC+0.08,0]} intensity={2.2} color="#FFC840" distance={6} decay={1.5}/>
      {/* Spotlights */}
      {[[-1.5,-0.9],[1.5,-0.9],[-1.5,0.9],[1.5,0.9]].map(([sx,sz],i)=>(
        <group key={i} position={[sx,FC-0.01,sz]}>
          <mesh><cylinderGeometry args={[0.065,0.055,0.025,16]}/><meshStandardMaterial color="#222" roughness={0.3} metalness={0.8}/></mesh>
          <pointLight position={[0,-0.05,0]} intensity={2.8} color="#FFE8C0" distance={3.5} decay={2}/>
        </group>
      ))}
      {/* Wood slat panels (back-left) */}
      {Array.from({length:14},(_,i)=>{const x=-HW+0.5+i*0.2; if(x>0.2)return null; return(
        <mesh key={i} castShadow position={[x,FC/2,-HD+0.045]}><boxGeometry args={[0.07,FC+0.02,0.05]}/><meshStandardMaterial color={c.slat} roughness={0.58}/></mesh>
      );})}
      {/* Marble TV panel */}
      <mesh receiveShadow position={[1.75,1.38,-HD+0.025]}><planeGeometry args={[2.4,2.1]}/><meshStandardMaterial color={c.marble} roughness={0.28} metalness={0.08}/></mesh>
      {/* Vertical LED bar */}
      <mesh position={[0.7,1.38,-HD+0.055]}><boxGeometry args={[0.04,1.6,0.04]}/><meshStandardMaterial color="#1A1A1A" roughness={0.4} metalness={0.7} emissive="#FFD080" emissiveIntensity={0.6}/></mesh>
      <pointLight position={[0.7,1.38,-HD+0.1]} intensity={1.2} color="#FFD080" distance={2.5} decay={2}/>
      {/* Window */}
      <mesh position={[-HW+0.03,1.45,-0.5]}><boxGeometry args={[0.06,2.1,2.0]}/><meshStandardMaterial color="#252525" roughness={0.35} metalness={0.65}/></mesh>
      <mesh position={[-HW+0.06,1.45,-0.5]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[1.95,2.05]}/><meshStandardMaterial color="#CCDFF5" transparent opacity={0.16} roughness={0.04} side={THREE.DoubleSide}/></mesh>
      <mesh position={[-HW+0.03,1.45,-0.5]}><boxGeometry args={[0.06,0.04,1.95]}/><meshStandardMaterial color="#252525" roughness={0.35} metalness={0.65}/></mesh>
      <pointLight position={[-HW+0.4,1.6,-0.5]} intensity={6} color="#FFF8F0" distance={8} decay={1.8}/>
      <pointLight position={[-HW+0.4,1.4,-0.5]} intensity={4} color="#FFF0E0" distance={6} decay={2}/>
      {/* Curtains */}
      <mesh position={[-HW+0.07,1.3,-1.55]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.75,2.2]}/><meshStandardMaterial color={c.curtain} roughness={0.97} transparent opacity={0.9} side={THREE.DoubleSide}/></mesh>
      <mesh position={[-HW+0.07,1.3, 0.55]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.75,2.2]}/><meshStandardMaterial color={c.curtain} roughness={0.97} transparent opacity={0.9} side={THREE.DoubleSide}/></mesh>
      {/* Skirting */}
      <mesh position={[0,0.065,-HD+0.015]}><boxGeometry args={[W,0.13,0.025]}/><meshStandardMaterial color={cc} roughness={0.72}/></mesh>
      <mesh position={[-HW+0.015,0.065,0]} rotation={[0,Math.PI/2,0]}><boxGeometry args={[D,0.13,0.025]}/><meshStandardMaterial color={cc} roughness={0.72}/></mesh>
      <mesh position={[ HW-0.015,0.065,0]} rotation={[0,-Math.PI/2,0]}><boxGeometry args={[D,0.13,0.025]}/><meshStandardMaterial color={cc} roughness={0.72}/></mesh>
    </group>
  );
}

/* ════════════════════════════════════════════════════════════
   FURNITURE COMPONENTS
════════════════════════════════════════════════════════════ */
function LSofa({ c, sel, onClick }) {
  return (
    <group position={[-0.7,0,-1.55]} onClick={onClick}>
      {sel && <group position={[0,0.48,0.2]}><SelBox w={3.3} h={1.0} d={2.4}/></group>}
      <mesh castShadow receiveShadow position={[0,0.22,0]}><boxGeometry args={[2.2,0.44,0.86]}/><meshStandardMaterial color={c.sofa} roughness={0.88}/></mesh>
      <mesh castShadow receiveShadow position={[0,0.62,-0.34]}><boxGeometry args={[2.2,0.5,0.2]}/><meshStandardMaterial color={c.sofa} roughness={0.88}/></mesh>
      <mesh castShadow receiveShadow position={[1.0,0.47,0]}><boxGeometry args={[0.22,0.3,0.86]}/><meshStandardMaterial color={c.sofa} roughness={0.85}/></mesh>
      {[-0.55,0.55].map((x,i)=><mesh key={i} castShadow position={[x,0.47,0]}><boxGeometry args={[0.98,0.07,0.74]}/><meshStandardMaterial color={c.sofa} roughness={0.93}/></mesh>)}
      {[-0.62,0,0.62].map((x,i)=><mesh key={i} castShadow position={[x,0.7,-0.3]}><boxGeometry args={[0.56,0.38,0.13]}/><meshStandardMaterial color={i===1?c.accent:c.sofa} roughness={0.9}/></mesh>)}
      <mesh castShadow receiveShadow position={[-1.7,0.22,0.55]}><boxGeometry args={[1.1,0.44,1.5]}/><meshStandardMaterial color={c.sofa} roughness={0.88}/></mesh>
      <mesh castShadow receiveShadow position={[-1.7,0.5,-0.18]}><boxGeometry args={[1.1,0.34,0.22]}/><meshStandardMaterial color={c.sofa} roughness={0.88}/></mesh>
      <mesh castShadow receiveShadow position={[-2.2,0.47,0.55]}><boxGeometry args={[0.22,0.3,1.5]}/><meshStandardMaterial color={c.sofa} roughness={0.85}/></mesh>
      {[[-0.94,0.34],[-0.94,-0.34],[0.94,0.34],[0.94,-0.34],[-2.12,1.0],[-2.12,0.1]].map(([x,z],i)=><mesh key={i} castShadow position={[x,0.04,z]}><cylinderGeometry args={[0.028,0.028,0.09,8]}/><meshStandardMaterial color={c.trim} roughness={0.45} metalness={0.3}/></mesh>)}
      <mesh castShadow position={[-1.7,0.47,0.4]} rotation={[0.08,0.15,0]}><planeGeometry args={[0.85,0.65]}/><meshStandardMaterial color={c.accent} roughness={0.95} side={THREE.DoubleSide}/></mesh>
    </group>
  );
}
function CoffeeTable({ c, sel, onClick }) {
  return (
    <group position={[0.3,0,-0.75]} onClick={onClick}>
      {sel && <group position={[0,0.25,0]}><SelBox w={1.2} h={0.5} d={1.2}/></group>}
      {Array.from({length:18},(_,i)=>{const a=(i/18)*Math.PI*2; return(<mesh key={i} castShadow position={[Math.sin(a)*0.29,0.21,Math.cos(a)*0.29]} rotation={[0,a,0]}><boxGeometry args={[0.075,0.42,0.045]}/><meshStandardMaterial color={c.slat} roughness={0.52}/></mesh>);})}
      <mesh castShadow position={[0,0.21,0]}><cylinderGeometry args={[0.2,0.2,0.42,28]}/><meshStandardMaterial color={c.slat} roughness={0.52}/></mesh>
      <mesh castShadow receiveShadow position={[0,0.44,0]}><cylinderGeometry args={[0.58,0.58,0.045,48]}/><meshStandardMaterial color={c.marble} roughness={0.2} metalness={0.06}/></mesh>
      <mesh castShadow position={[0.14,0.5,0.06]}><cylinderGeometry args={[0.04,0.06,0.15,12]}/><meshStandardMaterial color={c.wall||'#F5F2ED'} roughness={0.3}/></mesh>
      <mesh castShadow position={[-0.16,0.465,-0.07]}><boxGeometry args={[0.22,0.045,0.15]}/><meshStandardMaterial color={c.trim} roughness={0.8}/></mesh>
    </group>
  );
}
function Armchair({ c, sel, onClick }) {
  return (
    <group position={[1.85,0,-0.68]} rotation={[0,-0.52,0]} onClick={onClick}>
      {sel && <group position={[0,0.42,0]}><SelBox w={1.1} h={0.9} d={1.05}/></group>}
      <mesh castShadow receiveShadow position={[0,0.29,0]}><boxGeometry args={[0.72,0.13,0.7]}/><meshStandardMaterial color={c.chair} roughness={0.88}/></mesh>
      <mesh castShadow receiveShadow position={[0,0.58,-0.28]}><boxGeometry args={[0.72,0.54,0.1]}/><meshStandardMaterial color={c.chair} roughness={0.88}/></mesh>
      <mesh castShadow position={[0,0.38,0.04]}><boxGeometry args={[0.64,0.1,0.62]}/><meshStandardMaterial color={c.chair} roughness={0.9}/></mesh>
      {[[-0.3,0.3],[-0.3,-0.3],[0.3,0.3],[0.3,-0.3]].map(([x,z],i)=><mesh key={i} castShadow position={[x,z<0?0.22:0.13,z]}><boxGeometry args={[0.038,z<0?0.44:0.26,0.038]}/><meshStandardMaterial color={c.trim} roughness={0.45} metalness={0.2}/></mesh>)}
      {[-0.36,0.36].map((x,i)=><mesh key={i} castShadow position={[x,0.42,0]}><boxGeometry args={[0.038,0.075,0.68]}/><meshStandardMaterial color={c.trim} roughness={0.42} metalness={0.2}/></mesh>)}
    </group>
  );
}
function TVWall({ c, sel, onClick }) {
  return (
    <group onClick={onClick}>
      {sel && <group position={[1.75,1.38,-HD+0.35]}><SelBox w={2.5} h={2.2} d={0.5}/></group>}
      <mesh castShadow position={[1.75,1.56,-HD+0.08]}><boxGeometry args={[1.7,0.96,0.065]}/><meshStandardMaterial color="#0D0D0D" roughness={0.25} metalness={0.7}/></mesh>
      <mesh position={[1.75,1.57,-HD+0.048]}><planeGeometry args={[1.58,0.88]}/><meshStandardMaterial color="#101828" roughness={0.06} emissive="#0A1428" emissiveIntensity={0.5}/></mesh>
      <mesh castShadow receiveShadow position={[1.75,0.27,-HD+0.28]}><boxGeometry args={[2.1,0.5,0.48]}/><meshStandardMaterial color={c.tvunit} roughness={0.48} metalness={0.14}/></mesh>
      <mesh castShadow position={[1.75,0.535,-HD+0.28]}><boxGeometry args={[2.1,0.04,0.48]}/><meshStandardMaterial color={c.slat} roughness={0.4}/></mesh>
      <mesh position={[1.24,0.27,-HD+0.045]}><planeGeometry args={[0.96,0.44]}/><meshStandardMaterial color={c.trim} roughness={0.58}/></mesh>
      <mesh position={[2.26,0.27,-HD+0.045]}><planeGeometry args={[0.96,0.44]}/><meshStandardMaterial color={c.trim} roughness={0.58}/></mesh>
      {[[0.82,-0.82],[0.82,0.82],[-0.82,-0.82],[-0.82,0.82]].map(([ox,oz],i)=><mesh key={i} castShadow position={[1.75+ox*0.5,0.05,-HD+0.28+oz*0.12]}><cylinderGeometry args={[0.02,0.02,0.1,8]}/><meshStandardMaterial color={c.trim} roughness={0.3} metalness={0.5}/></mesh>)}
      <mesh castShadow position={[1.75,0.58,-HD+0.07]}><boxGeometry args={[1.15,0.08,0.08]}/><meshStandardMaterial color="#1A1A1A" roughness={0.5} metalness={0.45}/></mesh>
    </group>
  );
}
function Bookshelf({ c, sel, onClick }) {
  const bk=['#C0392B','#2980B9','#27AE60','#F39C12','#8E44AD','#16A085','#E74C3C','#D35400'];
  return (
    <group position={[-2.6,0,-1.8]} onClick={onClick}>
      {sel && <group position={[0.42,1.3,0.05]}><SelBox w={1.1} h={2.62} d={0.52}/></group>}
      <mesh castShadow receiveShadow position={[0.42,1.3,0]}><boxGeometry args={[1.0,2.6,0.48]}/><meshStandardMaterial color={c.trim} roughness={0.52}/></mesh>
      {[0.42,0.82,1.26,1.7,2.14].map((y,i)=><mesh key={i} castShadow position={[0.42,y,0]}><boxGeometry args={[0.96,0.04,0.44]}/><meshStandardMaterial color={c.slat} roughness={0.58}/></mesh>)}
      {[0.62,1.04,1.48,1.92].map((sy,si)=>Array.from({length:5+si%2},(_,bi)=><mesh key={`${si}-${bi}`} castShadow position={[0.08+bi*0.14,sy+0.13,0]}><boxGeometry args={[0.09,0.22,0.38]}/><meshStandardMaterial color={bk[(si*5+bi)%8]} roughness={0.8}/></mesh>))}
      {[0.7,1.12,1.56].map((y,i)=><pointLight key={i} position={[0.42,y,0.12]} intensity={0.7} color="#FF9A3C" distance={1.6} decay={2}/>)}
    </group>
  );
}
function FloorLamp({ c, pos, sel, onClick }) {
  return (
    <group position={pos} onClick={onClick}>
      {sel && <group position={[0,0.9,0]}><SelBox w={0.55} h={1.8} d={0.55}/></group>}
      <mesh castShadow receiveShadow position={[0,0.04,0]}><cylinderGeometry args={[0.19,0.23,0.08,20]}/><meshStandardMaterial color={c.trim} roughness={0.38} metalness={0.55}/></mesh>
      <mesh castShadow position={[0,0.88,0]}><cylinderGeometry args={[0.016,0.016,1.6,8]}/><meshStandardMaterial color={c.trim} roughness={0.28} metalness={0.75}/></mesh>
      <mesh castShadow position={[0,1.72,0]}><cylinderGeometry args={[0.26,0.18,0.36,22,1,true]}/><meshStandardMaterial color="#F5ECD0" roughness={0.96} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,1.66,0]}><sphereGeometry args={[0.12,12,10]}/><meshStandardMaterial color="#FFE8A0" emissive="#FFE070" emissiveIntensity={1.0} roughness={1}/></mesh>
      <pointLight position={[0,1.65,0]} intensity={2.0} color="#FFE0A0" distance={5.5} decay={2}/>
    </group>
  );
}
function Plant({ pos, sel, onClick }) {
  return (
    <group position={pos} onClick={onClick}>
      {sel && <group position={[0,0.85,0]}><SelBox w={0.75} h={1.7} d={0.75}/></group>}
      <mesh castShadow receiveShadow position={[0,0.2,0]}><cylinderGeometry args={[0.19,0.14,0.42,22]}/><meshStandardMaterial color="#A8876A" roughness={0.82}/></mesh>
      <mesh position={[0,0.42,0]}><torusGeometry args={[0.19,0.022,8,24]}/><meshStandardMaterial color="#8A6A50" roughness={0.7}/></mesh>
      <mesh receiveShadow position={[0,0.39,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.17,20]}/><meshStandardMaterial color="#3A2A1A" roughness={1.0}/></mesh>
      <mesh castShadow position={[0,0.92,0]}><cylinderGeometry args={[0.018,0.022,1.0,8]}/><meshStandardMaterial color="#3D5A2A" roughness={0.82}/></mesh>
      {[0.32,0.56,0.76,1.02,1.26].map((y,i)=>{const a=(i/5)*Math.PI*2+Math.PI/4,r=0.16+i*0.02;return(<mesh key={i} castShadow position={[Math.sin(a)*r,y+0.42,Math.cos(a)*r]} rotation={[0.35+i*0.06,a,0.2]}><sphereGeometry args={[0.19+(i%2)*0.04,8,6]}/><meshStandardMaterial color={i%2===0?'#3A7030':'#4A8A40'} roughness={0.9}/></mesh>);})}
    </group>
  );
}
function CeilingFan({ c, sel, onClick }) {
  const bladeRef = useRef();
  useFrame((_,dt)=>{ if(bladeRef.current) bladeRef.current.rotation.y+=dt*1.6; });
  return (
    <group position={[0,H-0.04,-0.4]} onClick={onClick}>
      {sel && <group position={[0,-0.15,0]}><SelBox w={1.5} h={0.4} d={1.5}/></group>}
      <mesh position={[0,0.16,0]}><cylinderGeometry args={[0.016,0.016,0.32,8]}/><meshStandardMaterial color="#2A2A2A" roughness={0.28} metalness={0.8}/></mesh>
      <mesh castShadow position={[0,-0.02,0]}><cylinderGeometry args={[0.16,0.14,0.2,20]}/><meshStandardMaterial color="#2A2A2A" roughness={0.36} metalness={0.65}/></mesh>
      <group ref={bladeRef} position={[0,-0.06,0]}>
        {[0,1,2].map(i=>{const a=(i/3)*Math.PI*2; return(<mesh key={i} castShadow position={[Math.sin(a)*0.52,0,Math.cos(a)*0.52]} rotation={[0,a+Math.PI/2,0.13]}><boxGeometry args={[0.94,0.026,0.17]}/><meshStandardMaterial color={c.slat} roughness={0.58}/></mesh>);})}
      </group>
    </group>
  );
}
function WallArt({ c }) {
  return (
    <group position={[0.2,1.7,-HD+0.04]}>
      {[-0.46,0.46].map((x,i)=>(
        <group key={i} position={[x,0,0]}>
          <mesh castShadow><boxGeometry args={[0.62,0.78,0.04]}/><meshStandardMaterial color="#1E1E1E" roughness={0.5}/></mesh>
          <mesh position={[0,0,0.025]}><planeGeometry args={[0.52,0.68]}/><meshStandardMaterial color={i===0?'#EDE5D8':'#E8E2D5'} roughness={0.95}/></mesh>
          <mesh position={[i===0?-0.05:0.05,0.06,0.032]}><circleGeometry args={[0.12,32]}/><meshStandardMaterial color={c.accent} roughness={0.9}/></mesh>
          <mesh position={[i===0?0.07:-0.04,-0.08,0.033]}><circleGeometry args={[0.08,32]}/><meshStandardMaterial color={c.trim} roughness={0.9}/></mesh>
        </group>
      ))}
    </group>
  );
}
function AreaRug({ c, rugColor }) {
  const col = rugColor || c.curtain;
  return <mesh receiveShadow rotation={[-Math.PI/2,0,0]} position={[0.3,0.004,-0.85]}><planeGeometry args={[3.2,2.3]}/><meshStandardMaterial color={col} roughness={0.96}/></mesh>;
}
function DiningSet({ c, sel, onClick }) {
  return (
    <group position={[0.3,0,-1.0]} onClick={onClick}>
      {sel && <group position={[0,0.45,0]}><SelBox w={2.6} h={0.9} d={2.0}/></group>}
      <mesh castShadow receiveShadow position={[0,0.77,0]}><boxGeometry args={[1.85,0.055,0.95]}/><meshStandardMaterial color={c.slat} roughness={0.5}/></mesh>
      {[[-0.78,-0.4],[0.78,-0.4],[-0.78,0.4],[0.78,0.4]].map(([x,z],i)=><mesh key={i} castShadow position={[x,0.38,z]}><cylinderGeometry args={[0.03,0.03,0.77,8]}/><meshStandardMaterial color={c.trim} roughness={0.48}/></mesh>)}
      {[[-0.6,0.72,0],[0.6,0.72,0],[-0.6,-0.72,Math.PI],[0.6,-0.72,Math.PI]].map(([x,z,ry],i)=>(
        <group key={i} position={[x,0,z]} rotation={[0,ry,0]}>
          <mesh castShadow receiveShadow position={[0,0.24,0]}><boxGeometry args={[0.44,0.055,0.44]}/><meshStandardMaterial color={c.chair} roughness={0.84}/></mesh>
          <mesh castShadow receiveShadow position={[0,0.52,-0.19]}><boxGeometry args={[0.44,0.52,0.06]}/><meshStandardMaterial color={c.sofa} roughness={0.84}/></mesh>
          {[-0.18,0.18].map((lx,j)=><mesh key={j} castShadow position={[lx,0.12,0]}><cylinderGeometry args={[0.022,0.022,0.24,6]}/><meshStandardMaterial color={c.trim} roughness={0.48}/></mesh>)}
        </group>
      ))}
    </group>
  );
}
function Bed({ c, sel, onClick }) {
  return (
    <group position={[0,0,-1.1]} onClick={onClick}>
      {sel && <group position={[0,0.4,0]}><SelBox w={2.2} h={0.85} d={2.3}/></group>}
      <mesh castShadow receiveShadow position={[0,0.16,0.1]}><boxGeometry args={[2.05,0.32,2.15]}/><meshStandardMaterial color={c.trim} roughness={0.55}/></mesh>
      <mesh castShadow receiveShadow position={[0,0.38,0.12]}><boxGeometry args={[1.88,0.23,1.9]}/><meshStandardMaterial color="#F0ECE6" roughness={0.96}/></mesh>
      <mesh castShadow receiveShadow position={[0,0.76,-0.95]}><boxGeometry args={[2.02,0.98,0.12]}/><meshStandardMaterial color={c.sofa} roughness={0.62}/></mesh>
      {[-0.5,0.5].map((x,i)=><mesh key={i} castShadow position={[x,0.56,-0.72]}><boxGeometry args={[0.72,0.12,0.5]}/><meshStandardMaterial color="#F8F4EE" roughness={0.95}/></mesh>)}
      <mesh castShadow position={[0,0.54,0.3]}><boxGeometry args={[1.85,0.065,1.3]}/><meshStandardMaterial color={c.sofa} roughness={0.9}/></mesh>
    </group>
  );
}
function Wardrobe({ c, sel, onClick }) {
  return (
    <group position={[-2.05,0,-2.0]} onClick={onClick}>
      {sel && <group position={[0,1.2,0]}><SelBox w={2.2} h={2.5} d={0.72}/></group>}
      <mesh castShadow receiveShadow position={[0,1.2,0]}><boxGeometry args={[2.0,2.42,0.62]}/><meshStandardMaterial color={c.trim} roughness={0.52}/></mesh>
      {[-0.5,0.5].map((x,i)=><mesh key={i} position={[x,1.2,0.32]}><planeGeometry args={[0.9,2.12]}/><meshStandardMaterial color={c.slat} roughness={0.48}/></mesh>)}
      {[-0.12,0.12].map((x,i)=><mesh key={i} castShadow position={[x,1.2,0.33]}><cylinderGeometry args={[0.016,0.016,0.12,8]}/><meshStandardMaterial color="#C0B090" roughness={0.25} metalness={0.85}/></mesh>)}
    </group>
  );
}
function Nightstand({ c, pos, sel, onClick }) {
  return (
    <group position={pos} onClick={onClick}>
      {sel && <group position={[0,0.35,0]}><SelBox w={0.58} h={0.72} d={0.5}/></group>}
      <mesh castShadow receiveShadow position={[0,0.3,0]}><boxGeometry args={[0.5,0.6,0.42]}/><meshStandardMaterial color={c.trim} roughness={0.52}/></mesh>
      <mesh castShadow position={[0,0.625,0]}><boxGeometry args={[0.52,0.04,0.44]}/><meshStandardMaterial color={c.slat} roughness={0.46}/></mesh>
      <mesh castShadow position={[0,0.76,0]}><cylinderGeometry args={[0.042,0.08,0.24,10]}/><meshStandardMaterial color={c.ceil||'#FAFAF7'} roughness={0.9}/></mesh>
      <pointLight position={[0,0.88,0]} intensity={1.0} color="#FFD070" distance={2.8} decay={2}/>
    </group>
  );
}
function StudyDesk({ c, sel, onClick }) {
  return (
    <group position={[1.5,0,-1.5]} onClick={onClick}>
      {sel && <group position={[0,0.42,0]}><SelBox w={1.6} h={0.88} d={0.85}/></group>}
      <mesh castShadow receiveShadow position={[0,0.77,0]}><boxGeometry args={[1.5,0.05,0.72]}/><meshStandardMaterial color={c.slat} roughness={0.48}/></mesh>
      {[[-0.68,-0.33],[0.68,-0.33],[-0.68,0.33],[0.68,0.33]].map(([x,z],i)=><mesh key={i} castShadow position={[x,0.38,z]}><boxGeometry args={[0.04,0.77,0.04]}/><meshStandardMaterial color={c.trim} roughness={0.48}/></mesh>)}
      <mesh castShadow position={[0,1.13,-0.24]}><boxGeometry args={[0.72,0.44,0.04]}/><meshStandardMaterial color="#0F0F0F" roughness={0.28} metalness={0.55}/></mesh>
      <mesh position={[0,1.14,-0.21]}><planeGeometry args={[0.64,0.38]}/><meshStandardMaterial color="#0A1428" roughness={0.08} emissive="#0A1428" emissiveIntensity={0.55}/></mesh>
    </group>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE
════════════════════════════════════════════════════════════ */
function Scene({ active, palette, wallColor, floorMat, ceilColor, lightTemp, lightBright, sofaMatId, rugColorId, showRug, showArt, selId, onSel, controlRef }) {
  const c = PALETTES[palette] || PALETTES.warm;
  const floorColor = FLOOR_COLOR_MAP[floorMat] || c.floor;
  const lc = { warm:'#FFF5E8', daylight:'#FFFFFF', cool:'#E8F0FF' }[lightTemp] || '#FFF5E8';
  const ac = { warm:'#FFF8F0', daylight:'#F5F8FF', cool:'#EEF4FF' }[lightTemp] || '#FFF8F0';
  const lb = lightBright || 1.0;
  const sofaColor = { beige:'#E8DFD0', gray:'#B0B5BC', navy:'#2C3E6A', olive:'#5A7A5A', rust:'#C07040' }[sofaMatId] || c.sofa;
  const rugColor = { beige:'#DDD5C0', gray:'#B0B0B0', terra:'#C4705A', blue:'#6A8AB0' }[rugColorId] || c.curtain;
  const oc = { ...c, sofa: sofaColor, chair: sofaColor };
  const o = id => onSel(id);
  return (
    <>
      <ambientLight intensity={0.42*lb} color={ac}/>
      <directionalLight position={[-HW+0.6,2.2,-0.8]} intensity={1.3*lb} color={lc} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-near={0.5} shadow-camera-far={22} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}/>
      <InsideCameraControls enabled={true} controlRef={controlRef}/>
      <RoomShell c={oc} wallColor={wallColor||c.wall} floorColor={floorColor} ceilColor={ceilColor||c.ceil}/>
      {showRug  && <AreaRug c={oc} rugColor={rugColor}/>}
      {showArt  && <WallArt c={oc}/>}
      {active.includes('sofa')         && <LSofa       c={oc} sel={selId==='sofa'}          onClick={()=>o('sofa')}/>}
      {active.includes('coffee')       && <CoffeeTable c={oc} sel={selId==='coffee'}         onClick={()=>o('coffee')}/>}
      {active.includes('armchair')     && <Armchair    c={oc} sel={selId==='armchair'}        onClick={()=>o('armchair')}/>}
      {(active.includes('tv-unit')||active.includes('tv')) && <TVWall c={oc} sel={selId==='tv-unit'||selId==='tv'} onClick={()=>o('tv-unit')}/>}
      {active.includes('bookshelf')    && <Bookshelf   c={oc} sel={selId==='bookshelf'}       onClick={()=>o('bookshelf')}/>}
      {active.includes('plant')        && <Plant    pos={[2.55,0,-2.05]} sel={selId==='plant'}       onClick={()=>o('plant')}/>}
      {active.includes('lamp')         && <FloorLamp   c={oc} pos={[-2.25,0,-0.45]} sel={selId==='lamp'} onClick={()=>o('lamp')}/>}
      {active.includes('fan')          && <CeilingFan  c={oc} sel={selId==='fan'}             onClick={()=>o('fan')}/>}
      {active.includes('dining-table') && <DiningSet   c={oc} sel={selId==='dining-table'}    onClick={()=>o('dining-table')}/>}
      {active.includes('bed')          && <Bed         c={oc} sel={selId==='bed'}             onClick={()=>o('bed')}/>}
      {active.includes('wardrobe')     && <Wardrobe    c={oc} sel={selId==='wardrobe'}         onClick={()=>o('wardrobe')}/>}
      {active.includes('nightstand')   && <Nightstand  c={oc} pos={[1.1,0,-1.85]} sel={selId==='nightstand'} onClick={()=>o('nightstand')}/>}
      {active.includes('side-table')   && <Nightstand  c={oc} pos={[1.1,0,-0.78]} sel={selId==='side-table'}  onClick={()=>o('side-table')}/>}
      {active.includes('study-table')  && <StudyDesk   c={oc} sel={selId==='study-table'}     onClick={()=>o('study-table')}/>}
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN EXPORT  — full design-tool UI matching reference
════════════════════════════════════════════════════════════ */
export default function Visualization360({ onNext, onBack, data, setData }) {
  const roomType = data.roomType || 'living';
  const catalog  = CATALOGS[roomType] || CATALOGS.living;
  const roomLabel = { living:'Living Room', bedroom:'Bedroom', dining:'Dining Room', study:'Study / Office' }[roomType] || 'Room';

  const initFurniture = () => {
    const from = (data.placedFurniture||[]).map(f=>f.id).filter(Boolean);
    return from.length ? from : catalog.slice(0,4).map(f=>f.id);
  };

  const [active,      setActive]      = useState(initFurniture);
  const [palette,     setPalette]     = useState(data.palette || 'warm');
  const [selId,       setSelId]       = useState(null);
  const [leftSection, setLeftSection] = useState('furniture');
  const [viewMode,    setViewMode]    = useState('360');
  const [activeAngle, setActiveAngle] = useState('front');
  const [wallColor,   setWallColor]   = useState(null);
  const [floorMat,    setFloorMat]    = useState('light-oak');
  const [ceilColor,   setCeilColor]   = useState(null);
  const [lightTemp,   setLightTemp]   = useState('warm');
  const [lightBright, setLightBright] = useState(1.0);
  const [sofaMatId,   setSofaMatId]   = useState('beige');
  const [rugColorId,  setRugColorId]  = useState('beige');
  const [showRug,     setShowRug]     = useState(true);
  const [showArt,     setShowArt]     = useState(true);
  const [mobilePanel, setMobilePanel] = useState(false);

  const controlRef = useRef(null);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  function toggleItem(id) {
    setActive(cur => cur.includes(id) ? cur.filter(x=>x!==id) : [...cur,id]);
  }
  function jumpTo(angle) {
    setActiveAngle(angle);
    controlRef.current?.jumpTo(CAM_PRESETS[angle]);
  }
  function nudge(f,r) { controlRef.current?.nudge({forward:f, right:r}); }

  function handleNext() {
    const placed = active.map(id => {
      const item = catalog.find(f=>f.id===id) || {id, label:id, emoji:'🪑'};
      return {...item, x:0, y:0, w:1.5, h:1.0};
    });
    setData(d => ({...d, placedFurniture:placed, palette, selectedFurniture:active}));
    onNext();
  }

  /* ── Properties Panel Content ── */
  function PropertiesContent() {
    switch (leftSection) {
      case 'walls':
        return (
          <div>
            <p className="text-xs font-bold text-gray-700 mb-3">Wall Color</p>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {WALL_COLORS.map(w=>(
                <button key={w.hex} onClick={()=>setWallColor(w.hex)}
                  className={`aspect-square rounded-lg border-2 transition ${wallColor===w.hex?'border-green-600 scale-105':'border-white hover:border-gray-300'}`}
                  style={{background:w.hex}} title={w.label}/>
              ))}
            </div>
            <button onClick={()=>setWallColor(null)} className="text-[10px] text-gray-400 hover:text-gray-600 underline">Reset to default</button>
          </div>
        );
      case 'floor':
        return (
          <div>
            <p className="text-xs font-bold text-gray-700 mb-3">Floor Material</p>
            <div className="space-y-1.5">
              {FLOOR_MATS_LIST.map(m=>(
                <button key={m.id} onClick={()=>setFloorMat(m.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border transition text-xs font-medium ${floorMat===m.id?'border-green-600 bg-green-50 text-green-700':'border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                  <div className="w-5 h-5 rounded shrink-0" style={{background:m.color}}/>
                  {m.label}
                  {floorMat===m.id && <span className="ml-auto text-green-600">✓</span>}
                </button>
              ))}
            </div>
          </div>
        );
      case 'ceiling':
        return (
          <div>
            <p className="text-xs font-bold text-gray-700 mb-3">Ceiling Color</p>
            <div className="space-y-1.5">
              {CEIL_COLORS.map(c=>(
                <button key={c.hex} onClick={()=>setCeilColor(c.hex)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border transition text-xs font-medium ${ceilColor===c.hex?'border-green-600 bg-green-50 text-green-700':'border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                  <div className="w-5 h-5 rounded border border-gray-200 shrink-0" style={{background:c.hex}}/>
                  {c.label} <span className="ml-auto text-gray-400 text-[10px]">{c.hex}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 'furniture':
        return (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Main Sofa</p>
              <div className="grid grid-cols-3 gap-1.5">
                {SOFA_OPTS.map(s=>(
                  <button key={s.id} onClick={()=>setSofaMatId(s.id)}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition ${sofaMatId===s.id?'border-green-600 bg-green-50':'border-gray-200 hover:border-gray-300'}`}>
                    <div className="w-6 h-6 rounded" style={{background:s.color}}/>
                    <span className="text-[9px] text-gray-600 text-center leading-tight">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Overall Palette</p>
              <div className="space-y-1">
                {PALETTE_OPTS.map(p=>(
                  <button key={p.id} onClick={()=>setPalette(p.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition ${palette===p.id?'bg-green-50 text-green-700 border border-green-500':'text-gray-600 hover:bg-gray-50'}`}>
                    <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{background:p.color}}/>{p.label}
                    {palette===p.id && <span className="ml-auto text-green-600">✓</span>}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Rug Color</p>
              <div className="grid grid-cols-4 gap-1.5">
                {RUG_OPTS.map(r=>(
                  <button key={r.id} onClick={()=>setRugColorId(r.id)}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition ${rugColorId===r.id?'border-green-600 bg-green-50':'border-gray-200'}`}>
                    <div className="w-5 h-5 rounded" style={{background:r.color}}/>
                    <span className="text-[8px] text-gray-500">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 'lighting':
        return (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-gray-700 mb-2">Temperature</p>
              <div className="space-y-1">
                {[{id:'warm',label:'Warm (3000K)',dot:'#FFD070'},{id:'daylight',label:'Daylight (5000K)',dot:'#FFFFFF'},{id:'cool',label:'Cool (6500K)',dot:'#C8E0FF'}].map(t=>(
                  <button key={t.id} onClick={()=>setLightTemp(t.id)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition ${lightTemp===t.id?'bg-green-50 text-green-700 border border-green-500':'border border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    <div className="w-3.5 h-3.5 rounded-full border border-gray-300 shrink-0" style={{background:t.dot}}/>
                    {t.label}
                    {lightTemp===t.id && <span className="ml-auto">✓</span>}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <p className="text-xs font-bold text-gray-700">Brightness</p>
                <span className="text-xs text-gray-500">{Math.round(lightBright*100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">🌑</span>
                <input type="range" min={30} max={180} value={Math.round(lightBright*100)}
                  onChange={e=>setLightBright(+e.target.value/100)}
                  className="flex-1 accent-green-600"/>
                <span className="text-xs text-gray-400">☀️</span>
              </div>
            </div>
          </div>
        );
      case 'plants':
        return (
          <div className="space-y-3">
            <p className="text-xs font-bold text-gray-700 mb-2">Plant Options</p>
            {catalog.filter(f=>f.id==='plant').length>0 && (
              <button onClick={()=>toggleItem('plant')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition border ${active.includes('plant')?'border-green-600 bg-green-50 text-green-700':'border-gray-200 text-gray-600'}`}>
                🌿 Large Floor Plant
                <span className={`ml-auto w-4 h-4 rounded-full border-2 flex items-center justify-center ${active.includes('plant')?'bg-green-600 border-green-600':'border-gray-300'}`}>
                  {active.includes('plant') && <span className="text-white text-[8px]">✓</span>}
                </span>
              </button>
            )}
          </div>
        );
      case 'decor':
        return (
          <div className="space-y-2">
            <p className="text-xs font-bold text-gray-700 mb-2">Decorative Elements</p>
            {[{id:'rug',label:'Area Rug',state:showRug,set:setShowRug},{id:'art',label:'Wall Art',state:showArt,set:setShowArt}].map(d=>(
              <button key={d.id} onClick={()=>d.set(v=>!v)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition border ${d.state?'border-green-600 bg-green-50 text-green-700':'border-gray-200 text-gray-600'}`}>
                {d.label}
                <span className={`ml-auto w-4 h-4 rounded-full border-2 flex items-center justify-center ${d.state?'bg-green-600 border-green-600':'border-gray-300'}`}>
                  {d.state && <span className="text-white text-[8px]">✓</span>}
                </span>
              </button>
            ))}
          </div>
        );
      default:
        return (
          <div className="space-y-2">
            <p className="text-xs font-bold text-gray-700 mb-2">Furniture in Room</p>
            {catalog.map(item=>{
              const on=active.includes(item.id);
              return (
                <button key={item.id} onClick={()=>toggleItem(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition border ${on?'border-green-600 bg-green-50 text-green-700':'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  <span>{item.emoji}</span><span className="flex-1">{item.label}</span>
                  {on && <span className="text-green-600">✓</span>}
                </button>
              );
            })}
          </div>
        );
    }
  }

  return (
    <div className="fixed inset-0 z-[999] flex flex-col" style={{background:'#EAE8E3'}}>

      {/* ── TOP: Title + 5 view thumbnails ── */}
      <div className="bg-white border-b border-gray-200 flex items-stretch shrink-0">
        {/* Title (desktop only) */}
        <div className="w-44 px-4 py-3 border-r border-gray-200 hidden md:flex flex-col justify-center shrink-0">
          <p className="text-base font-black text-gray-900 leading-tight">360° VIEW</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">{roomLabel}</p>
        </div>

        {/* Thumbnails */}
        <div className="flex-1 flex gap-2 px-3 py-2 overflow-x-auto items-center">
          {VIEW_ANGLES.map((a,i)=>(
            <button key={a.id} onClick={()=>jumpTo(a.id)}
              className={`shrink-0 rounded-lg overflow-hidden border-2 transition ${activeAngle===a.id?'border-green-600 shadow-md':'border-gray-200 hover:border-gray-400'}`}
              style={{width:120, height:68}}>
              <div className="w-full h-full relative flex items-end" style={{background:a.grad}}>
                {activeAngle===a.id && (
                  <div className="absolute inset-0 bg-green-600/10 flex items-center justify-center">
                    <span className="text-green-700 text-[9px] font-bold bg-green-100 px-1.5 rounded">CURRENT</span>
                  </div>
                )}
                <div className="w-full bg-black/30 px-1.5 py-0.5">
                  <p className="text-white text-[9px] font-semibold">0{i+1} {a.label}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Mobile close */}
        <div className="flex items-center px-3 md:hidden">
          <button onClick={onBack} className="text-gray-500 text-lg font-bold">✕</button>
        </div>
      </div>

      {/* ── MAIN: Left + Center + Right ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT SIDEBAR */}
        <div className="w-44 bg-white border-r border-gray-200 flex-col hidden md:flex shrink-0">
          <div className="px-2 pt-3 pb-1">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1.5">Room Editor</p>
            {ROOM_EDITOR_SECTIONS.map(sec=>(
              <button key={sec.id} onClick={()=>setLeftSection(sec.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium transition ${leftSection===sec.id?'bg-green-50 text-green-700':'text-gray-600 hover:bg-gray-50'}`}>
                <span className="text-sm leading-none shrink-0">{sec.icon}</span>
                {sec.label}
              </button>
            ))}
          </div>
          <div className="border-t border-gray-100 mx-3 my-1"/>
          <div className="px-2 py-1">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1.5">View Options</p>
            {VIEW_MODES.map(m=>(
              <button key={m.id} onClick={()=>{ setViewMode(m.id); if(m.id==='top') jumpTo('top'); else jumpTo('front'); }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${viewMode===m.id?'bg-green-600 text-white':'text-gray-500 hover:bg-gray-50'}`}>
                <span className="text-sm leading-none shrink-0">{m.icon}</span>{m.label}
              </button>
            ))}
          </div>
          <div className="mt-auto p-3">
            <button onClick={handleNext}
              className="w-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5">
              💾 SAVE PROJECT
            </button>
          </div>
        </div>

        {/* CENTER: 3D Canvas */}
        <div className="flex-1 relative bg-black">
          <Canvas shadows gl={{ toneMapping:THREE.ACESFilmicToneMapping, toneMappingExposure:1.18, outputColorSpace:THREE.SRGBColorSpace, antialias:true }}>
            <Suspense fallback={null}>
              <Scene
                active={active} palette={palette} wallColor={wallColor} floorMat={floorMat}
                ceilColor={ceilColor} lightTemp={lightTemp} lightBright={lightBright}
                sofaMatId={sofaMatId} rugColorId={rugColorId} showRug={showRug} showArt={showArt}
                selId={selId} onSel={id=>setSelId(cur=>cur===id?null:id)} controlRef={controlRef}
              />
            </Suspense>
          </Canvas>

          {/* Arrow controls — bottom center */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-auto select-none">
            <button onClick={()=>nudge(1,0)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">↑</button>
            <div className="flex gap-1">
              <button onClick={()=>nudge(0,-1)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">←</button>
              <button onClick={()=>nudge(-1,0)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">↓</button>
              <button onClick={()=>nudge(0,1)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">→</button>
            </div>
            <div className="flex gap-1 mt-0.5">
              <button onClick={()=>nudge(2.5,0)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">+</button>
              <button onClick={()=>nudge(-2.5,0)} className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm font-bold">−</button>
              <button onClick={()=>{ const el=document.documentElement; el.requestFullscreen?.()||el.webkitRequestFullscreen?.(); }}
                className="w-8 h-8 bg-black/65 hover:bg-black/85 text-white text-sm rounded-lg transition backdrop-blur-sm">⛶</button>
            </div>
          </div>

          {/* Mobile panel toggle */}
          <button onClick={()=>setMobilePanel(v=>!v)}
            className="absolute top-3 right-3 md:hidden bg-black/65 text-white text-xs px-3 py-2 rounded-xl font-bold backdrop-blur-sm">
            ▶ Edit
          </button>
        </div>

        {/* RIGHT PANEL: Properties */}
        <div className="w-52 bg-white border-l border-gray-200 flex-col hidden md:flex shrink-0">
          <div className="px-4 pt-4 pb-2 border-b border-gray-100">
            <p className="text-xs font-black text-gray-800 uppercase tracking-widest">Properties</p>
            <p className="text-[9px] text-gray-400 mt-0.5 capitalize">{leftSection}</p>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <PropertiesContent/>
          </div>
          <div className="border-t border-gray-100 px-3 py-2">
            <p className="text-[9px] text-gray-400 text-center">{active.length} piece{active.length!==1?'s':''} · {palette} palette</p>
          </div>
        </div>
      </div>

      {/* Mobile slide-in panel */}
      {mobilePanel && (
        <div className="md:hidden fixed inset-0 z-[1000] flex">
          <div className="flex-1 bg-black/50" onClick={()=>setMobilePanel(false)}/>
          <div className="w-72 bg-white h-full overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <p className="font-bold text-gray-800 text-sm">Room Editor</p>
              <button onClick={()=>setMobilePanel(false)} className="text-gray-500 text-xl">✕</button>
            </div>
            <div className="flex px-3 py-2 gap-1 overflow-x-auto border-b">
              {ROOM_EDITOR_SECTIONS.map(s=>(
                <button key={s.id} onClick={()=>setLeftSection(s.id)}
                  className={`shrink-0 text-[9px] px-2 py-1 rounded-full font-medium transition ${leftSection===s.id?'bg-green-600 text-white':'bg-gray-100 text-gray-600'}`}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-3">
              <PropertiesContent/>
            </div>
          </div>
        </div>
      )}

      {/* ── BOTTOM BAR ── */}
      <div className="bg-white border-t border-gray-200 h-12 flex items-center px-4 gap-2 shrink-0 relative">
        {/* View mode buttons */}
        <div className="hidden sm:flex gap-1">
          {[{id:'360',label:'2D FLOOR PLAN'},{id:'top',label:'3D TOP VIEW'},{id:'walkthrough',label:'WALKTHROUGH'}].map((m,i)=>(
            <button key={i}
              onClick={()=>{ if(i===1) jumpTo('top'); else jumpTo('front'); }}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition ${i===0?'text-gray-500 hover:bg-gray-100 border border-gray-200':i===1?'text-gray-500 hover:bg-gray-100 border border-gray-200':'bg-green-600 text-white'}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Center hint */}
        <p className="hidden lg:block text-[10px] text-gray-400 absolute left-1/2 -translate-x-1/2 text-center whitespace-nowrap">
          Click and drag to look around · Use arrows or scroll to move
        </p>

        {/* Action buttons */}
        <div className="ml-auto flex gap-2">
          <button onClick={onBack}
            className="text-xs font-bold text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
            ← Back
          </button>
          <button onClick={handleNext}
            className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-1.5 rounded-lg transition whitespace-nowrap">
            Get Cost Estimate →
          </button>
        </div>
      </div>
    </div>
  );
}
