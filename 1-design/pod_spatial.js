// Extensie neinvaziva: podul spatial si insula AURORA. Nu modifica lumea originala.
export function creeazaPodSpatial(THREE, scene, {slab=false}={}) {
 const root=new THREE.Group(); scene.add(root);
 const aur=new THREE.MeshStandardMaterial({color:0xcaa15a,metalness:.76,roughness:.26});
 const cyan=new THREE.MeshStandardMaterial({color:0x55eaff,emissive:0x12b8e9,emissiveIntensity:1.7,metalness:.35,roughness:.22});
 const piatra=new THREE.MeshStandardMaterial({color:0x23445a,roughness:.84,flatShading:true});
 const cristal=new THREE.MeshStandardMaterial({color:0x75e8ff,emissive:0x1dbaff,emissiveIntensity:1.1,transparent:true,opacity:.76,metalness:.1,roughness:.18});
 const insula=new THREE.Group(); insula.position.set(52,6,-73);root.add(insula);
 const rock=new THREE.Mesh(new THREE.ConeGeometry(13,22,9,4),piatra);rock.rotation.z=Math.PI;rock.position.y=-10.8;insula.add(rock);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(12.5,10.5,2,12),new THREE.MeshStandardMaterial({color:0x2b6e73,roughness:.85}));top.position.y=-.6;insula.add(top);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(10.3,.13,8,96),cyan);ring.rotation.x=Math.PI/2;ring.position.y=.48;insula.add(ring);
 const monolith=new THREE.Group();monolith.position.y=4;insula.add(monolith);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(3.2,1),cristal);monolith.add(core);
 for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(4.9+i*.85,.11,7,72),i===1?aur:cyan);r.rotation.set(i*.7,.4+i*.6,i*.3);monolith.add(r)}
 for(let i=0;i<(slab?12:24);i++){const a=i*2.39996,r=4+Math.sqrt(i/(slab?12:24))*6;const c=new THREE.Mesh(new THREE.ConeGeometry(.38+ i%3*.1,1.5+i%4*.55,5),i%3?cristal:cyan);c.position.set(Math.cos(a)*r,.8+ i%3*.35,Math.sin(a)*r);insula.add(c)}
 const start=new THREE.Vector3(14,3,-72),end=new THREE.Vector3(40,6,-73);
 const curve=new THREE.CatmullRomCurve3([start,new THREE.Vector3(21,3.8,-72.4),new THREE.Vector3(28,4.8,-72.7),new THREE.Vector3(34,5.8,-73),end]);
 const deck=new THREE.Mesh(new THREE.TubeGeometry(curve,72,1.55,9,false),new THREE.MeshStandardMaterial({color:0x1d3b50,metalness:.6,roughness:.42}));root.add(deck);
 for(const side of [-1,1]){
   const points=[];for(let i=0;i<=45;i++){const p=curve.getPoint(i/45);p.z+=side*1.8;p.y+=1.15;points.push(p)}
   root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),70,.105,7),cyan));
 }
 const pads=[];for(let i=0;i<=25;i++){const p=curve.getPoint(i/25), tangent=curve.getTangent(i/25);const pad=new THREE.Mesh(new THREE.BoxGeometry(.18,.08,2.9),i%5===0?aur:cyan);pad.position.copy(p);pad.position.y+=1.45;pad.rotation.y=Math.atan2(tangent.z,tangent.x);root.add(pad);pads.push(pad)}
 const gate=new THREE.Mesh(new THREE.TorusGeometry(4,.3,12,64),aur);gate.position.set(41,8,-73);gate.rotation.y=Math.PI/2;root.add(gate);
 const light=new THREE.PointLight(0x38cfff,slab?12:25,45);light.position.set(42,12,-73);root.add(light);
 return {update(t){monolith.rotation.y=t*.22;core.rotation.y=-t*.4;ring.rotation.z=t*.08;light.intensity=(slab?10:22)+Math.sin(t*1.6)*3;},curve,insula};
}
