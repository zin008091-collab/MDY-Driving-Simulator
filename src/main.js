import {
  Engine, Scene, Vector3, HemisphericLight, DirectionalLight, MeshBuilder,
  StandardMaterial, Color3, FollowCamera, FreeCamera, Color4,
  ShadowGenerator, DefaultRenderingPipeline
} from "@babylonjs/core";
import "./style.css";

const canvas = document.getElementById("gameCanvas");
const engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, antialias: true });
const scene = new Scene(engine);
scene.clearColor = new Color4(0.48, 0.67, 0.78, 1);
scene.fogMode = Scene.FOGMODE_EXP;
scene.fogColor = new Color3(0.48, 0.67, 0.78);
scene.fogDensity = 0.0028;

const hemi = new HemisphericLight("skyLight", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.82;
const sun = new DirectionalLight("sun", new Vector3(-0.45, -1, 0.3), scene);
sun.position = new Vector3(30, 60, -20);
sun.intensity = 1.35;
sun.diffuse = new Color3(1, 0.91, 0.78);
sun.specular = new Color3(1, 0.94, 0.84);
scene.shadowsEnabled = true;
const shadows = new ShadowGenerator(1024, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 16;
shadows.setDarkness(0.28);

function mat(name, color, roughness = 0.85) {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = Color3.FromHexString(color);
  m.specularColor = new Color3(0.24, 0.24, 0.24);
  m.roughness = roughness;
  return m;
}
const roadMat = mat("asphalt", "#343b42");
const lineMat = mat("road-markings", "#e9e6d8");
const grassMat = mat("grass", "#6c8960");
const curbMat = mat("curb", "#b8b4a6");
const buildingMats = ["#d6c6a7", "#c5b8a0", "#e1d7c5", "#b9c1bd", "#d2b8a6"].map((c,i)=>mat("building-"+i,c));
const carMat = mat("vehicle-red", "#8e1715", 0.35);
const glassMat = mat("glass", "#243846", 0.18);
glassMat.alpha = 0.88;
const darkMat = mat("tyres", "#17191c");
const concreteMat = mat("concrete", "#aaa69a");
const metalMat = mat("painted-metal", "#42494d", 0.42);
const warmWindowMat = mat("warm-window", "#b6a078", 0.3);
const lampMat = mat("lamp-glass", "#f4dca5", 0.2);
const whitePaint = mat("vehicle-white-trim", "#e8e4d8", 0.35);
const tailLampMat = mat("tail-lamps", "#b51f19", 0.28);
const headLampMat = mat("head-lamps", "#fff0c4", 0.18);

const ground = MeshBuilder.CreateGround("ground", { width: 500, height: 500, subdivisions: 4 }, scene);
ground.position.y = -0.14; ground.material = grassMat; ground.receiveShadows = true;
const road = MeshBuilder.CreateGround("main-road", { width: 18, height: 420 }, scene);
road.position.y = 0; road.material = roadMat; road.receiveShadows = true;
const crossRoad = MeshBuilder.CreateGround("cross-road", { width: 240, height: 14 }, scene);
crossRoad.position.y = 0.015; crossRoad.material = roadMat; crossRoad.receiveShadows = true;
for (let z=-195; z<210; z+=12) {
  const dash = MeshBuilder.CreateBox("center-line", {width:0.22,height:0.035,depth:5},scene);
  dash.position.set(0,0.04,z); dash.material=lineMat;
}
for (let side of [-1,1]) {
  const sidewalk = MeshBuilder.CreateBox("sidewalk",{width:3,height:0.22,depth:420},scene);
  sidewalk.position.set(side*10.5,0.02,0); sidewalk.material=curbMat; sidewalk.receiveShadows=true;
}
const buildings=[];
for(let side of [-1,1]) {
  for(let z=-190;z<=190;z+=19) {
    const width=8+Math.random()*8, depth=10+Math.random()*7, height=7+Math.random()*20;
    const b=MeshBuilder.CreateBox("Mandalay-building",{width,height,depth},scene);
    b.position.set(side*(18+Math.random()*10),height/2,z+(Math.random()*5-2.5));
    b.material=buildingMats[Math.floor(Math.random()*buildingMats.length)];
    b.receiveShadows = true; shadows.addShadowCaster(b); buildings.push(b);
    const roof=MeshBuilder.CreateBox("roof",{width:width+0.25,height:0.35,depth:depth+0.25},scene);
    roof.position.set(b.position.x,height+0.12,b.position.z); roof.material=mat("roof-"+buildings.length,"#77746e"); roof.receiveShadows=true; shadows.addShadowCaster(roof);
    for(let floor=1;floor<Math.min(4,Math.floor(height/4));floor++){
      for(let wx of [-1,1]) {
        const win=MeshBuilder.CreateBox("window",{width:0.12,height:1.2,depth:1.5},scene);
        win.position.set(b.position.x+wx*(width/2+0.07),floor*3.2,b.position.z+(Math.random()-0.5)*depth*0.65);
        win.material=Math.random()>0.72?warmWindowMat:glassMat;
      }
    }
  }
}
// Simple street trees
const trunkMat=mat("tree-trunk","#62452f"), leafMat=mat("tree-leaves","#426b43");
for(let side of [-1,1]) for(let z=-180;z<190;z+=28){
  const x=side*(13+Math.random()*2);
  const trunk=MeshBuilder.CreateCylinder("tree-trunk",{height:3,diameter:0.45},scene);
  trunk.position.set(x,1.5,z); trunk.material=trunkMat; shadows.addShadowCaster(trunk);
  const crown=MeshBuilder.CreateSphere("tree-crown",{diameter:4.5,segments:8},scene);
  crown.position.set(x,4,z); crown.material=leafMat; shadows.addShadowCaster(crown);
}
// Street furniture and facade detail help break the repeated block shapes.
const signMat = mat("shop-sign", "#6c3025", 0.55);
const poleMat = mat("street-pole", "#555b5d", 0.48);
for (let side of [-1,1]) {
  for (let z=-170; z<180; z+=38) {
    const pole = MeshBuilder.CreateCylinder("street-light-pole", {height:7.2,diameter:0.16,tessellation:10}, scene);
    pole.position.set(side*12.2,3.6,z); pole.material=poleMat; shadows.addShadowCaster(pole);
    const arm = MeshBuilder.CreateBox("street-light-arm", {width:1.3,height:0.12,depth:0.12}, scene);
    arm.position.set(side*11.7,7.0,z); arm.material=poleMat;
    const lamp = MeshBuilder.CreateBox("street-light-head", {width:0.48,height:0.16,depth:0.28}, scene);
    lamp.position.set(side*11.15,6.96,z); lamp.material=lampMat;
  }
  for (let z=-185; z<190; z+=19) {
    const shop = MeshBuilder.CreateBox("shop-front", {width:0.12,height:1.65,depth:5.2}, scene);
    shop.position.set(side*22.05,1.15,z); shop.material=signMat;
    const awning = MeshBuilder.CreateBox("shop-awning", {width:1.0,height:0.16,depth:5.6}, scene);
    awning.position.set(side*21.55,2.2,z); awning.material=whitePaint;
  }
}
// Lightweight traffic vehicles for the first city prototype
const trafficMats = ["#d9d9d2", "#26394a", "#b34b32", "#d5ad54"].map((c,i)=>mat("traffic-"+i,c,0.4));
const traffic=[];
for(let i=0;i<8;i++){
  const lane=i%2===0?-3.2:3.2;
  const t=MeshBuilder.CreateBox("traffic-car-"+i,{width:1.75,height:0.72,depth:3.5},scene);
  t.position.set(lane,0.58,-175+i*48);
  t.material=trafficMats[i%trafficMats.length]; shadows.addShadowCaster(t);
  const cabin=MeshBuilder.CreateBox("traffic-cabin-"+i,{width:1.42,height:0.55,depth:1.65},scene);
  cabin.parent=t; cabin.position.y=0.58; cabin.material=glassMat;
  traffic.push({mesh:t,lane,speed:5+(i%4)*1.6});
}
// Car body and cabin
const car= new (class {
  constructor(){
    this.root=MeshBuilder.CreateBox("car-root",{width:2.05,height:0.75,depth:4.2},scene);
    this.root.position.set(0,0.78,-55); this.root.material=carMat; shadows.addShadowCaster(this.root);
    this.cabin=MeshBuilder.CreateBox("cabin",{width:1.65,height:0.78,depth:2.05},scene);
    this.cabin.parent=this.root; this.cabin.position.set(0,0.68,-0.15); this.cabin.material=glassMat;
    this.wheels=[];
    for(const x of [-1.04,1.04]) for(const z of [-1.35,1.35]){
      const w=MeshBuilder.CreateCylinder("wheel",{height:0.28,diameter:0.72,tessellation:20},scene);
      w.rotation.z=Math.PI/2; w.parent=this.root; w.position.set(x,-0.25,z); w.material=darkMat; this.wheels.push(w);
    }
    this.speed=0; this.yaw=0; this.steer=0;
  }
})();
// Vehicle details: glass, bumpers, grille, mirrors, headlamps and tail lamps.
function carPart(name, size, pos, material) {
  const part = MeshBuilder.CreateBox(name, size, scene);
  part.parent = car.root; part.position.set(pos[0], pos[1], pos[2]); part.material = material;
  return part;
}
carPart("front-bumper", {width:2.08,height:0.18,depth:0.22}, [0,-0.13,2.08], metalMat);
carPart("rear-bumper", {width:2.08,height:0.18,depth:0.22}, [0,-0.13,-2.08], metalMat);
carPart("front-grille", {width:0.78,height:0.24,depth:0.035}, [0,0.02,2.205], darkMat);
for (const x of [-0.72,0.72]) {
  carPart("headlamp", {width:0.42,height:0.22,depth:0.045}, [x,0.18,2.18], headLampMat);
  carPart("tail-lamp", {width:0.38,height:0.25,depth:0.045}, [x,0.18,-2.18], tailLampMat);
  const mirror = MeshBuilder.CreateBox("side-mirror", {width:0.22,height:0.16,depth:0.32}, scene);
  mirror.parent=car.root; mirror.position.set(x*1.28,0.55,0.55); mirror.material=metalMat;
}
carPart("hood-highlight", {width:1.35,height:0.025,depth:0.9}, [0,0.39,1.3], whitePaint);
const camera=new FollowCamera("follow-camera",new Vector3(0,6,-65),scene);
camera.lockedTarget=car.root; camera.radius=12; camera.heightOffset=4.5; camera.rotationOffset=180; camera.cameraAcceleration=0.06; camera.maxCameraSpeed=30; camera.attachControl(canvas,true);
scene.activeCamera=camera;
const pipeline = new DefaultRenderingPipeline("mdy-cinematic-pipeline", true, scene, [camera]);
pipeline.fxaaEnabled = true;
pipeline.samples = 2;
pipeline.bloomEnabled = true;
pipeline.bloomThreshold = 0.82;
pipeline.bloomWeight = 0.12;
pipeline.bloomKernel = 48;
pipeline.imageProcessingEnabled = true;
pipeline.imageProcessing.contrast = 1.12;
pipeline.imageProcessing.exposure = 1.08;
pipeline.imageProcessing.toneMappingEnabled = true;
pipeline.imageProcessing.toneMappingType = 1;

const keys={}; window.addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();});
window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let driving=false;
let weatherIndex=0;
let isNight=false;
const weatherModes=["SUNNY","CLOUDY","FOG"];
const $=id=>document.getElementById(id);
const hero=$("hero"),hud=$("hud"),touch=$("touchControls"),help=$("help");
function setDriving(on){
  driving=on; hero.classList.toggle("hidden",on); hud.classList.toggle("hidden",!on);
  touch.classList.toggle("hidden",!on); help.classList.toggle("hidden",!on);
  $("toast").textContent=on?"Drive carefully — welcome to Mandalay":"Prototype environment loaded";
  $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),2200);
}
$("driveBtn").addEventListener("click",()=>setDriving(true));
$("exitBtn").addEventListener("click",()=>setDriving(false));
$("howBtn").addEventListener("click",()=>{ $("toast").textContent="WASD / Arrow keys to drive · Touch controls on mobile"; $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),3000); });
$("environmentBtn").addEventListener("click",()=>{
  weatherIndex=(weatherIndex+1)%weatherModes.length;
  const mode=weatherModes[weatherIndex];
  scene.fogDensity=mode==="FOG"?0.009:mode==="CLOUDY"?0.0045:0.0028;
  hemi.intensity=mode==="CLOUDY"?0.55:(isNight?0.2:0.82);
  sun.intensity=mode==="CLOUDY"?0.65:(isNight?0.12:1.25);
  $("environmentBtn").textContent=mode;
  $("toast").textContent="WEATHER · "+mode;
  $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),1800);
});
window.addEventListener("keydown",e=>{
  if(e.key.toLowerCase()==="n"){
    isNight=!isNight;
    scene.clearColor=isNight?new Color4(0.035,0.055,0.10,1):new Color4(0.48,0.67,0.78,1);
    scene.fogColor=isNight?new Color3(0.035,0.055,0.10):new Color3(0.48,0.67,0.78);
    hemi.intensity=isNight?0.2:0.82; sun.intensity=isNight?0.12:1.25;
    $("toast").textContent=isNight?"TIME · NIGHT":"TIME · DAY";
    $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),1800);
  }
});
$("langBtn").addEventListener("click",()=>{
  const mm=$("langBtn").textContent==="မြန်မာ";
  $("langBtn").textContent=mm?"English":"မြန်မာ";
  $("intro").textContent=mm?"မန္တလေးမြို့ကို လွတ်လပ်စွာ မောင်းနှင်စူးစမ်းလိုက်ပါ။":"Discover Mandalay. Take the wheel. Drive your own story.";
  $("driveBtn").innerHTML=mm?"မောင်းနှင်မည် <span>↗</span>":"START DRIVING <span>↗</span>";
});
document.querySelectorAll("[data-key]").forEach(btn=>{
  const k=btn.dataset.key;
  const down=e=>{e.preventDefault();keys[k]=true;};
  const up=e=>{e.preventDefault();keys[k]=false;};
  btn.addEventListener("pointerdown",down); btn.addEventListener("pointerup",up);
  btn.addEventListener("pointerleave",up); btn.addEventListener("pointercancel",up);
});
window.addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));

engine.runRenderLoop(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,0.04);
  traffic.forEach(t=>{
    t.mesh.position.z+=t.speed*dt;
    if(t.mesh.position.z>215)t.mesh.position.z=-215;
  });
  if(driving){
    const forward=keys.w||keys.arrowup, brake=keys.s||keys.arrowdown;
    const left=keys.a||keys.arrowleft, right=keys.d||keys.arrowright;
    if(forward) car.speed=Math.min(car.speed+18*dt,42);
    else if(brake) car.speed=Math.max(car.speed-34*dt,-8);
    else car.speed*=Math.pow(0.985,dt*60);
    if(keys[" "]) car.speed*=Math.pow(0.91,dt*60);
    const steerInput=(left?-1:0)+(right?1:0);
    car.steer+=(steerInput-car.steer)*Math.min(7*dt,1);
    car.yaw+=car.steer*(0.55+Math.min(Math.abs(car.speed)/25,1)*0.75)*dt*Math.sign(car.speed||1);
    car.root.rotation.y=car.yaw;
    const direction=new Vector3(Math.sin(car.yaw),0,Math.cos(car.yaw));
    car.root.position.addInPlace(direction.scale(car.speed*dt));
    car.root.position.x=Math.max(-7,Math.min(7,car.root.position.x));
    car.wheels.forEach(w=>w.rotation.x+=car.speed*dt/0.36);
    $("speedValue").textContent=String(Math.round(Math.abs(car.speed)*3.6)).padStart(3,"0");
    $("gearValue").textContent="GEAR · "+(car.speed>1?"D":car.speed< -1?"R":"N");
  }
  scene.render();
});
window.addEventListener("resize",()=>engine.resize());
