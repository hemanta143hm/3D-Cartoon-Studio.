from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

start = s.find(' if(name==="Mother"){', s.find('function finishNextFiveCharacter'))
end = s.find('\n }\n\n if(name==="Father"){', start)

if start == -1 or end == -1:
    raise SystemExit("Mother design block not found. No changes made.")

new = r'''
 if(name==="Mother"){
  // Traditional silk saree with a clearly visible drape.
  function cloth(points,color,z){
   const shape=new THREE.Shape();
   shape.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++){
    shape.lineTo(points[i][0],points[i][1]);
   }
   shape.closePath();
   const mesh=new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshToonMaterial({
     color,
     side:THREE.DoubleSide
    })
   );
   mesh.position.z=z;
   mesh.castShadow=true;
   mesh.receiveShadow=true;
   b.add(mesh);
   return mesh;
  }

  const pink="#e98eae";
  const light="#f7c5d5";
  const gold="#e9bd58";
  const dark="#b85c83";

  // Main saree skirt wrapping the lower body.
  cloth([
   [-.34,-.48],[-.29,-.62],[.29,-.62],[.34,-.48],
   [.27,-.12],[-.27,-.12]
  ],pink,.335);

  // Pleat lines on the front.
  for(const x of [-.20,-.10,0,.10,.20]){
   cloth([
    [x-.025,-.58],[x-.045,-.18],
    [x+.015,-.18],[x+.035,-.58]
   ],light,.342);
  }

  // Diagonal pallu across the blouse and torso.
  cloth([
   [-.30,.35],[-.13,.38],[.30,-.39],
   [.20,-.48],[.08,-.40]
  ],light,.355);

  // Golden pallu border.
  cloth([
   [-.32,.35],[-.27,.37],[.25,-.39],
   [.20,-.43]
  ],gold,.36);

  // Decorative lower saree border.
  cloth([
   [-.34,-.57],[.34,-.57],[.32,-.62],[-.32,-.62]
  ],gold,.36);

  // Back pallu and rear saree border.
  cloth([
   [-.30,.34],[-.12,.37],[.28,-.38],
   [.18,-.47],[.02,-.35]
  ],pink,-.335);

  cloth([
   [.22,-.40],[.29,-.37],[-.17,.37],[-.23,.35]
  ],gold,-.36);

  // Blouse neckline and sleeve accents.
  cloth([
   [-.18,.27],[0,.19],[.18,.27],[.15,.34],[-.15,.34]
  ],dark,.365);

  // Traditional jewellery.
  ring(0,.07,.375,.12,.018,gold);
  ball(0,-.045,.39,.035,.045,.025,gold);

  // Small golden decorative details.
  for(const x of [-.22,-.11,0,.11,.22]){
   ball(x,-.53,.365,.018,.018,.012,gold);
  }
 }
'''

s = s[:start] + new + s[end+3:]
p.write_text(s)

print("MOTHER TRADITIONAL SAREE DESIGN APPLIED")
print("Front pallu, pleats, golden borders and back drape added.")
