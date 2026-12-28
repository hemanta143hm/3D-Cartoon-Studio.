const $=id=>document.getElementById(id), S=()=>window.studio, A=window.Android;
const POLICE_STATION_LOCATION_GUIDE="For police stories use police map locations: station_entrance, reception, inspector_cabin, investigation_room, interrogation_room, lockup, second_lockup, evidence_room, cctv_control, staff_room, police_parking, police_motorcycles, visitor_waiting, campus_gate. Keep scene action consistent with the selected location.";
const HOSPITAL_LOCATION_GUIDE="For hospital stories use hospital map locations: emergency, reception, waiting_area, opd, icu, operation_theatre, general_ward, pharmacy, laboratory, ambulance_bay, campus_gate. Match medical actions to the selected room and use doctors, nurses, patients and ambulance staff appropriately.";
const AIRPORT_LOCATION_GUIDE="For airport stories use airport locations: terminal_entrance, check_in, security, immigration, departure_lounge, boarding_gate, arrival_hall, baggage_claim, runway, airplane, control_tower, airport_bus, taxiway. Create connected scenes for check-in, security, boarding, takeoff, aerial flight and landing. Use airplane and runway scenes for cinematic flight shots. The airport aircraft has an animated taxi, takeoff, cruise and landing cycle. Use realistic airport staff, pilots, cabin crew and passengers. Keep airport scene coordinates in the airport map area.";
const RAILWAY_LOCATION_GUIDE="For railway stories use railway map locations: station_entrance, ticket_counter, waiting_hall, station_master, platform_one, platform_two, platform_three, train_engine, train_coaches, foot_overbridge, railway_signals, food_vendor. Use passengers, vendors and railway staff naturally; keep train scenes on tracks and platform scenes on platforms.";
const RESTAURANT_HOTEL_LOCATION_GUIDE="For restaurant and hotel stories use restaurant locations: restaurant_entrance, dining_hall, kitchen, food_counter, outdoor_dining, hotel_entrance, reception, hotel_lobby, guest_rooms, hotel_balcony, swimming_pool, pool_deck, garden, fountain, parking. Use chefs, waiters, receptionists, guests and cleaners naturally. Create connected scenes for cooking, serving food, check-in, room service, swimming and resort activities. Keep actions consistent with each location.";
const FARM_LOCATION_GUIDE="For farm stories use farm locations: farmhouse, barn, grain_silos, crop_fields, vegetable_garden, greenhouse, dairy_shed, tractor, irrigation_canal, pond, water_pump, hay_storage, chicken_coop, animal_paddock. Use farmers, farm workers and animals naturally. Create scenes about sowing, watering, harvesting, milking, feeding animals and tractor work. Keep actors near the selected farm location.";
const RAILWAY_JUNCTION_LOCATION_GUIDE="For Indian railway junction and metro interchange stories use locations: main_station_concourse, platform_one, platform_two, railway_track, passenger_train, train_coaches, foot_overbridge, signal_control_room, railway_signals, metro_entrance, underground_metro_station, metro_train, metro_ticket_gates, bus_taxi_stand. Include passengers, railway staff, ticket inspectors, porters, drivers, vendors, families and commuters. Use platform announcements, train arrivals/departures, boarding, waiting, ticket checking, metro transfers and station exploration. Keep characters safely on platforms and walkways, away from active tracks.";
const TEMPLE_FAIR_LOCATION_GUIDE="For Indian temple and festival fair stories use locations: temple_courtyard, temple_main_entrance, sanctum_entrance, temple_shikhara, temple_mandapa, prayer_hall, sanctum_altar, temple_bells, side_shrine, temple_garden, festival_entrance, rath_yatra_chariot, chariot_wheels, flower_shop, prasad_shop, sweets_shop, festival_food_stall, handicraft_shop, coconut_water_stall, cultural_stage, dance_performance_area, festival_ferris_wheel, festival_food_court, rangoli_courtyard. Use devotees, priests, musicians, dancers, artisans, vendors, families, children and festival volunteers. Include temple visits, prayers, aarti, flower offerings, Rath Yatra, chariot procession, fair shopping, cultural performances and food-stall scenes. Keep characters on the courtyard and procession paths; do not place them inside the sanctum altar.";
const ZOO_LOCATION_GUIDE="For zoo and wildlife safari stories use locations: zoo_main_gate, zoo_ticket_counter, zoo_main_path, lion_enclosure, lion_viewing_area, tiger_enclosure, tiger_viewing_area, elephant_habitat, elephant_viewing_area, giraffe_savannah, zebra_savannah, giraffe_and_zebra, deer_meadow, deer_meadow_view, antelope_meadow, monkey_island, monkey_island_bridge, bird_aviary, bird_aviary_entrance, parrot_aviary, crocodile_pond, crocodile_pond_view, aquarium_entrance, aquarium_fish_gallery, reptile_house, zoo_veterinary_hospital, animal_care_center, safari_jeep_route, safari_jeep, zoo_food_court, zoo_gift_shop. Use zoo visitors, children, guides, animal keepers, veterinarians, ticket staff and safari drivers. Include guided tours, animal feeding demonstrations, wildlife observation, safari rides, aquarium visits and animal-care stories. Keep visitors in designated paths and outside animal enclosures.";
const RAILWAY_CROSSING_LOCATION_GUIDE="For Indian village railway crossing and bus stand stories use locations: railway_crossing, railway_tracks, west_crossing_gate, east_crossing_gate, railway_signal, passenger_train, goods_train, village_bus_stand, bus_waiting_shelter, village_bus, auto_rickshaw_stand, taxi_stand, railway_ticket_counter, railway_waiting_room, railway_tea_stall, village_grocery_shop, railway_foot_overbridge, crossing_warning_signs. Use passengers, train drivers, railway guards, bus conductors, auto drivers, shopkeepers, tea vendors, villagers and children. Include train arrival, crossing closure, waiting passengers, bus departure, ticket buying and tea-stall conversations. Keep characters clear of the railway tracks when trains pass.";
const SHOPPING_STREET_LOCATION_GUIDE="For Indian shopping street and residential colony stories use locations: main_market_road, grocery_store, medical_store, vegetable_shop, clothing_shop, mobile_shop, salon, bank, post_office, shopping_street, residential_colony, apartment_-42_-22, apartment_-42_17, apartment_42_-22, apartment_42_17, atm_center, community_hall, children_playground, swings_and_slide, neighborhood_park, street_vendor_stalls, colony_street_traffic, colony_bus_stop. Use shopkeepers, customers, residents, children, families, delivery workers, guards and street vendors. Include shopping, buying groceries, visiting the doctor shop, banking, neighborhood meetings, children playing, apartment life and street conversations. Keep actors in the relevant shop, road or colony location.";
const TRANSPORT_LOCATION_GUIDE="For transport hub stories use locations: main_transport_road, intercity_terminal, terminal_entrance, bus_ticket_counters, passenger_waiting_lounge, bus_platform_one, bus_platform_two, bus_platform_three, bus_platform_four, intercity_bus_bay, city_bus_depot, city_bus_parking, taxi_stand, auto_rickshaw_stand, multilevel_parking, parking_entry, food_court, public_restrooms, departure_information_board, transport_control_room, staff_office, pedestrian_overbridge, transport_hub_main_gate. Use bus drivers, conductors, passengers, families, tourists, taxi drivers, auto drivers, security guards and terminal staff. Include ticket booking, boarding, bus arrivals and departures, waiting, travel planning, luggage handling and passenger announcements. Keep scenes within the relevant terminal or transport area.";
const SPORTS_LOCATION_GUIDE="For sports stadium stories use locations: stadium_main_gate, ticket_booth, football_ground, cricket_pitch, center_circle, main_grandstand, north_stand, south_stand, vip_gallery, commentary_box, scoreboard, stadium_floodlights, player_dressing_room, team_changing_room, players_lounge, cricket_practice_nets, training_ground, indoor_arena_entrance, basketball_court, badminton_courts, wrestling_arena, sports_equipment_room, running_track. Use athletes, coaches, referees, commentators, trainers, spectators and sports staff. Include cricket matches, football games, basketball, badminton, wrestling, warm-ups, team talks, practice sessions and award ceremonies. Keep sports scenes within the matching venue.";
const MUSEUM_LOCATION_GUIDE="For museum and science center stories use locations: museum_entrance, ticket_counter, museum_reception, dinosaur_gallery, dinosaur_skeleton, fossil_display, planetarium, solar_system_exhibit, science_laboratory, experiment_tables, robot_exhibition, history_gallery, ancient_artifacts, physics_exhibition, museum_gift_shop, museum_cafe. Create scenes with visitors, students, guides, scientists, museum staff and families. Include guided tours, science demonstrations, space shows, fossil discoveries and educational conversations. Plan scenes across connected exhibition halls.";
const CONSTRUCTION_LOCATION_GUIDE="For construction site and smart city stories use locations: construction_access_road, highrise_construction, building_scaffolding, scaffolding, tower_crane, crane_operator_cabin, crane_loading_area, mobile_crane, excavator, excavator_digging_area, bulldozer, cement_mixer_truck, building_material_storage, brick_storage, steel_storage, concrete_mixing_area, bridge_construction, site_office, worker_rest_area, safety_barriers. Include construction workers, engineers, crane operators, site supervisors and delivery drivers. Create scenes about site visits, teamwork, planning, building progress, machinery movement and safety briefings. Keep characters away from moving machinery; do not imply real machinery operation instructions.";
const FIRE_RESCUE_LOCATION_GUIDE="For fire station and rescue stories use locations: fire_station, fire_engine_garage, emergency_control_room, watch_tower, fire_engine, rescue_fire_engine, ambulance, fire_hydrants, rescue_training_tower, burning_building, rescue_scene, water_hose, water_rescue_stream, rescue_ladder, rescue_training_ground, emergency_road. Create scenes with firefighters, dispatch staff, ambulance crew and residents. Include alarm dispatch, firefighters preparing vehicles, engines driving to the rescue scene, ladder and hose operations, ambulance response and training exercises. Fire and smoke are visual scene effects; do not describe dangerous real-world procedures in operational detail.";
const METRO_CITY_LOCATION_GUIDE="For metro city stories use locations: metro_entrance, platform_one, platform_two, underground_tunnel, metro_train, train_front, ticket_counter, smart_ticket_gates, escalators, stairs, platform_signs, city_flyover, bus_terminal, taxi_stand. Create connected journeys with passengers, ticket staff, security, drivers and city pedestrians. Include ticket buying, platform waiting, train arrival, boarding-area conversations, city traffic and bus or taxi connections. The train moves along the platform; do not claim characters are seated inside it unless a supported pose is implemented.";
const COLLEGE_LOCATION_GUIDE="For college stories use locations: main_entrance, academic_block, classrooms, lecture_rooms, computer_lab, library, auditorium, auditorium_stage, canteen, food_counter, principal_office, staff_room, boys_hostel, girls_hostel, sports_ground, college_garden, campus_gate, security_cabin, college_parking. Create connected campus stories with students, teachers, principal, lab assistants, librarians, guards and canteen staff. Include classes, lab sessions, library study, sports and college events.";
const SHOPPING_MALL_LOCATION_GUIDE="For shopping mall stories use locations: main_entrance, central_lobby, central_atrium, clothing_stores, electronics_store, sports_store, toy_store, shoe_store, escalators, glass_elevators, food_court, cinema, cinema_screen, gaming_zone, supermarket, mall_seating, parking_area. Create connected stories with shoppers, shopkeepers, security, families, friends and food staff. Use different floors and shop areas. Do not claim characters ride escalators or elevators unless supported.";
const WEDDING_LOCATION_GUIDE="For wedding stories use locations: grand_entrance, palace_hall, wedding_stage, varmala_area, mandap, guest_seating, dining_hall, wedding_kitchen, food_counters, fountain, flower_garden, parking_area. Plan Indian wedding events with bride, groom, family, guests, decorators and caterers. Include baraat arrival, welcome, varmala, mandap ceremony, family photos and dining. Keep scenes within the wedding palace.";
const AMUSEMENT_PARK_LOCATION_GUIDE="For amusement park stories use locations: entrance, ticket_counter, ferris_wheel, roller_coaster, coaster_track, merry_go_round, water_ride, splash_pool, arcade, food_stalls, picnic_area, garden. Use ride operators, visitors, families and food vendors. Create connected scenes for ticket buying, rides, games, snacks and park exploration. Ferris wheel rotates and roller coaster cart moves. Do not claim unsupported ride seating or character interactions.";
const WORLDS=["railwayjunction",'templefair','zoo','railwaycrossing','shoppingstreet','transport','sports','museum','construction','firestation','metro','college','shoppingmall','wedding','amusement','restaurant','farm','airport','railway','hospital','police','village','city','beach','horror','school','market','newvillage','forest','horror_inside','school_inside'];
const ACTUAL_WORLDS=WORLDS.filter(w=>!w.endsWith('_inside'));

const NEW_VILLAGE_LOCATION_GUIDE = `
NEWVILLAGE MAP - EXACT SCENE LOCATIONS:
- S-shaped curved road: X 0, Z 0. Use for walking, cycling and travelling shots.
- Large pond and bridge: X -24, Z 5. Use for fishing, talking and water-side scenes.
- Temple: X 0, Z -48. Use for prayer and festival scenes.
- Grocery shop: X -9, Z -47. Use for buying, selling and conversations.
- Bus shelter: X 11, Z -47. Use for waiting and arrival scenes.
- Well and hand pump: X 2, Z 29. Use for collecting water.
- Cattle shed: X 0, Z 48. Use for cows, feeding and farm work.
- Hay stacks: X 8, Z 42. Use for animal feeding.
- North-west rice field: X -29, Z -55.
- North-east rice field: X 29, Z -55.
- South-west rice field: X -29, Z 55.
- South-east rice field: X 30, Z 55.
- One-floor house: X -39, Z -38.
- Two-floor house: X 39, Z -36.
- Three-floor house: X -39, Z -10.
- Blue three-floor house: X 39, Z 21.
- Large trees: X 52, Z 0.
AUTONOMOUS CINEMATOGRAPHER:
Choose the camera mode independently for every scene:
- wide: establish the complete location and environment.
- close: facial expressions and emotional dialogue.
- orbit: circle around characters for dramatic moments.
- low: powerful hero entry or imposing character.
- high: show surroundings, crowds or vulnerable moments.
- tracking: follow moving characters.
- over_shoulder: natural two-person conversation framing.
- dramatic: tense confrontation or suspense.
- reveal: reveal a new location or important character.
Do not use the same camera mode in every scene. Match the shot to the story and action. Camera follows the active characters automatically.
AUTONOMOUS AI MOVIE DIRECTOR MODE:
1. You are the independent movie director. Make creative decisions yourself; do not ask the user to select locations, actions, emotions or camera shots.
2. First understand the complete story, then divide it into logical cinematic scenes with beginning, middle and ending.
3. Automatically select the most suitable map and exact location for every scene using the location guide.
4. Choose locations based on story meaning: temple for prayer, pond for fishing or emotional talks, fields for farming, cattle shed for animals, shop for shopping, houses for family scenes and road for travel.
5. Decide how many available characters should appear in each scene, their positions, actions, emotions and Hindi dialogue.
6. Give each character a meaningful destination. Use x,z as starting position and toX,toZ as destination. Convert New Village local coordinates into world coordinates by multiplying X and Z by 6.
7. For movement between locations, create connected scenes and use realistic intermediate destinations along the curved village road. Never teleport characters.
8. Automatically choose the best supported camera mode: wide for establishing shots and landscapes, close for emotion and dialogue, orbit for dramatic reveals.
9. Vary camera choices, character actions, emotions and locations. Avoid repetitive scenes.
10. Keep actors near the actual selected location, with enough distance from buildings and props to avoid collisions.
11. Use the scanned active map BOUNDS as the real playable map limits. For every map, use its full available X/Z area; do NOT restrict normal maps to -30..30. Spread scenes across different map zones and real locations instead of repeatedly shooting near the centre. Keep actors inside the scanned boundaries with a small safety margin. New Village local coordinates are multiplied by 6 as already specified.
12. Use only locations and features that actually exist in the selected map. Never invent a building or claim an unavailable interaction.
13. Maintain story continuity: remember where characters were in the previous scene and plan their next movement logically.
14. Make cinematic decisions independently while keeping the user's requested story and characters unchanged.
15. Every NEW scene must contain 2 to 4 planned camera shots in shots. Each shot has at (0 to 1), angle (0 to 360), height (2 to 50), distance (6 to 80), and on (actor id or null).
16. Plan shots chronologically. Vary angles and distances for location establishing, expressions, movement tracking and reveals.
17. Keep camera positions in open space. Never deliberately place cameras inside buildings, walls, trees or solid objects.
18. Use the complete 4x4 scanned map survey and exact object coordinates to understand where everything is.
19. Plan a genuine journey through the map: use different zones and distant real locations when the story calls for them.
20. Do not keep all scenes near the map centre or inside one small area. Use the full map boundaries and travel logically between locations.
21. Before choosing a scene, check the active world's scanned zones and select a location that actually exists there.
22. If a zone is open, use it for road travel, walking, establishing shots or transitions; do not invent buildings there.
`;

const ACTIONS=['idle','walk','run','dance','jump','wave','talk','laugh','clap','cheer','bow','think','sneak','sleep','spin','eat','drink','hold','hug'];
let scenes=[],playing=false,prompt_='',generating=false,generationStop=false,plannedTotal=0;
const preview=document.createElement('button');preview.textContent='👁 Preview';
if(A)$('textVideoStart').before(preview);
const status=t=>$('textVideoStatus').textContent=t;
const pending={};let seq=0;
window.onGemini=(id,ok,text)=>{const p=pending[id];delete pending[id];p&&(ok?p[0](text):p[1](new Error(text)))};
const ask=p=>new Promise((ok,no)=>{if(!A)return no(new Error('Gemini sirf Android app mein chalta hai.'));window.refreshEpisodeGuide?.();const id=++seq;pending[id]=[ok,no];A.gemini(id,p+(window.EPISODE_GUIDE||''))});
const rules=()=>`Return ONLY JSON {"scenes":[{"title":"","world":"","seconds":8,"camera":"wide|close|orbit|low|high|tracking|over_shoulder|dramatic|reveal","actors":[{"id":0,"x":0,"z":0,"toX":0,"toZ":0,"action":"","emotion":"happy|sad|angry|surprised"}],"lines":[{"id":0,"text":"Hindi in Devanagari"}],"shots":[{"at":0,"angle":0,"height":10,"distance":24,"on":null},{"at":0.5,"angle":90,"height":7,"distance":12,"on":0}]}]}.
world is one of ${WORLDS}
${NEW_VILLAGE_LOCATION_GUIDE} ${FARM_LOCATION_GUIDE} ${RESTAURANT_HOTEL_LOCATION_GUIDE} ${RAILWAY_JUNCTION_LOCATION_GUIDE} ${TEMPLE_FAIR_LOCATION_GUIDE} ${ZOO_LOCATION_GUIDE} ${RAILWAY_CROSSING_LOCATION_GUIDE} ${SHOPPING_STREET_LOCATION_GUIDE} ${TRANSPORT_LOCATION_GUIDE} ${SPORTS_LOCATION_GUIDE} ${MUSEUM_LOCATION_GUIDE} ${CONSTRUCTION_LOCATION_GUIDE} ${FIRE_RESCUE_LOCATION_GUIDE} ${METRO_CITY_LOCATION_GUIDE} ${COLLEGE_LOCATION_GUIDE} ${SHOPPING_MALL_LOCATION_GUIDE} ${WEDDING_LOCATION_GUIDE} ${AMUSEMENT_PARK_LOCATION_GUIDE} ${POLICE_STATION_LOCATION_GUIDE} ${HOSPITAL_LOCATION_GUIDE} ${RAILWAY_LOCATION_GUIDE} ${AIRPORT_LOCATION_GUIDE}. AIRPORT FLIGHT DIRECTOR: Plan a connected airport journey: terminal check-in, security, departure lounge, boarding gate, aircraft boarding, runway taxi, takeoff, aerial flight and landing. Vary camera modes for runway wide shots, cockpit close-ups, cabin conversations, window views and aerial tracking. Do not claim characters are seated unless a supported seated pose is implemented. FOREST LOCATIONS: waterfall (0,-30), river (0,-12), bridge (0,-12), cave (28,-30), trail (0,18), ranger hut (-34,34), campsite (19,34), deer (-25,22), rabbits (26,20). Use forest for jungle and wildlife stories. action is one of ${ACTIONS}. x,z,toX,toZ must remain inside the scanned active-world map bounds; keep actors at least 8 apart except hug pairs: create two actors with action hug, positioned 1.3 units apart and facing each other. Use only these character ids: ${S().heroes.map((h,i)=>i+'='+(h.name||'Hero '+(i+1))).join('; ')}${S().imported?'; "imported"=user ka imported model (id string)':''}. Max 4 actors per scene. No other features exist.`;

async function surveyStoryMaps(){
 const st=S(),actual=ACTUAL_WORLDS;
 status('AI poori story padhkar maps select kar raha hai…');

 const plan=cleanJSON(await ask(
  `${rules()}
You are the map director. Read the COMPLETE story carefully.
Choose EVERY actual map needed anywhere in this story.
You may choose from 1 to ${actual.length} maps.
Available exact map IDs: ${actual.join(', ')}.
Return ONLY JSON: {"maps":["exact_map_id","exact_map_id"]}.
Use exact lowercase IDs only. Do not include horror_inside or school_inside;
those are interior modes of horror and school.
Do not omit a map needed for any story event.
Story: ${prompt_}`
 ));

 const selected=Array.isArray(plan.maps)
  ? [...new Set(plan.maps.map(x=>String(x).trim().toLowerCase()).filter(x=>actual.includes(x)))]
  : [];

 if(!selected.length)
  throw new Error('AI ne valid story maps select nahi kiye. Dobara try karo.');

 if(selected.length>actual.length)
  throw new Error('Map selection limit invalid hai.');

 const originalWorld=st.world;
 const camera=st.camera;
 const savedPosition=camera.position.clone();
 const savedQuaternion=camera.quaternion.clone();
 const savedUp=camera.up.clone();
 const savedFov=camera.fov;
 const savedZoom=camera.zoom;
 const wasHorror=!!st.scene.userData.horrorInteriorMode;
 const wasSchool=!!st.scene.userData.schoolInteriorMode;
 const output=[];

 try{
  for(let i=0;i<selected.length;i++){
   const w=selected[i];
   status(`AI map survey ${i+1}/${selected.length}: ${w}`);

   st.setWorld(w);
   await new Promise(resolve=>setTimeout(resolve,350));

   const root=st.scene.userData.worlds?.[w];
   if(!root)
    throw new Error('Map load/survey failed: '+w);

   root.updateMatrixWorld(true);
   const bounds=new st.THREE.Box3().setFromObject(root);
   if(bounds.isEmpty())
    throw new Error('Map bounds nahi mile: '+w);

   const minX=bounds.min.x,maxX=bounds.max.x;
   const minZ=bounds.min.z,maxZ=bounds.max.z;
   const width=Math.max(1,maxX-minX);
   const depth=Math.max(1,maxZ-minZ);
   const found=[],seen=new Set();

   // Read existing visible meshes only. No mesh or geometry is created.
   root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||!o.visible)return;

    const b=new st.THREE.Box3().setFromObject(o);
    if(b.isEmpty())return;

    const dx=b.max.x-b.min.x;
    const dz=b.max.z-b.min.z;
    const dy=b.max.y-b.min.y;

    if(dy<.8||dx<.7||dz<.7)return;
    if(dx>75||dz>75||dx*dz>2200)return;

    const x=(b.min.x+b.max.x)/2;
    const z=(b.min.z+b.max.z)/2;
    if(x<minX-2||x>maxX+2||z<minZ-2||z>maxZ+2)return;

    let parent=o;
    while(parent&&parent!==root&&!parent.name)parent=parent.parent;

    const name=String(
     o.userData?.locationName||parent?.name||o.geometry?.type||'map object'
    ).replace(/[|,\n]/g,' ').slice(0,28);

    const key=[name,Math.round(x/2),Math.round(z/2)].join(':');
    if(seen.has(key))return;
    seen.add(key);
    found.push({name,x,z,dx,dz,dy});
   });

   const zones=[];
   for(let iz=0;iz<4;iz++){
    for(let ix=0;ix<4;ix++){
     const x1=minX+width*ix/4;
     const x2=minX+width*(ix+1)/4;
     const z1=minZ+depth*iz/4;
     const z2=minZ+depth*(iz+1)/4;

     const items=found
      .filter(o=>o.x>=x1&&o.x<=x2&&o.z>=z1&&o.z<=z2)
      .sort((a,b)=>(b.dx*b.dz+b.dy)-(a.dx*a.dz+a.dy))
      .slice(0,6)
      .map(o=>`${o.name}@${Math.round(o.x)},${Math.round(o.z)}(${Math.round(o.dx)}x${Math.round(o.dz)}x${Math.round(o.dy)})`);

     zones.push(`Z${iz*4+ix+1}[x${Math.round(x1)}..${Math.round(x2)},z${Math.round(z1)}..${Math.round(z2)}]: ${items.join('; ')||'open area'}`);
    }
   }

   output.push(
    `${w}: BOUNDS x${Math.round(minX)}..${Math.round(maxX)}, z${Math.round(minZ)}..${Math.round(maxZ)}; SIZE ${Math.round(width)}x${Math.round(depth)}; OBJECTS ${found.length}; ${zones.join(' | ')}`
   );
  }

  window.ACTIVE_MAP_SURVEY=output.join('\n');
  status(`Survey complete: ${selected.length} maps, ${output.length} map reports.`);
 }finally{
  // Restore original map, interior mode and exact camera state.
  st.setWorld(originalWorld);

  if(wasHorror&&originalWorld==='horror')st.enterHorrorInterior();
  if(wasSchool&&originalWorld==='school')st.enterSchoolInterior();

  camera.position.copy(savedPosition);
  camera.quaternion.copy(savedQuaternion);
  camera.up.copy(savedUp);
  camera.fov=savedFov;
  camera.zoom=savedZoom;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
 }
}

const cleanJSON=t=>{if(typeof t!=='string')throw new Error('AI response text nahi hai.');let v=t.replace(/```(?:json)?/gi,'').trim();const a=v.indexOf('{'),b=v.lastIndexOf('}');if(a<0||b<a)throw new Error('AI ne valid JSON nahi diya.');v=v.slice(a,b+1).replace(/,\s*([}\]])/g,'$1');return JSON.parse(v)};
const parse=t=>{const j=typeof t==='string'?cleanJSON(t):t;const l=Array.isArray(j)?j:(j.scenes||[j]);if(!Array.isArray(l)||!l.length||!l.every(s=>s&&WORLDS.includes(s.world)&&Array.isArray(s.actors)&&s.actors.length<=4&&s.actors.every(a=>a&&['x','z','toX','toZ'].every(k=>a[k]===undefined||Number.isFinite(a[k]))&&(typeof a.id==='number'||a.id==='imported'))&&(s.lines===undefined||Array.isArray(s.lines)&&s.lines.every(l=>typeof l?.text==='string'))&&(s.shots===undefined||Array.isArray(s.shots)&&s.shots.length>=2&&s.shots.length<=4&&s.shots.every(q=>q&&Number.isFinite(q.at)&&q.at>=0&&q.at<=1&&Number.isFinite(q.angle)&&Number.isFinite(q.height)&&Number.isFinite(q.distance)&&(q.on===undefined||q.on===null||typeof q.on==='number'||typeof q.on==='string')))))throw new Error('AI ka jawab sahi format mein nahi tha. Dobara try karo.');return l};
function render(){
 $('textVideoSceneList').replaceChildren(...scenes.map((s,i)=>{
  const d=document.createElement('details'),h=document.createElement('summary');
  const title=document.createElement('input'),world=document.createElement('select');
  const seconds=document.createElement('input'),camera=document.createElement('select');
  const t=document.createElement('textarea'),save=document.createElement('button'),re=document.createElement('button');
  h.textContent=`${i+1}. ${s.title} (${s.world})`;
  title.value=s.title||'';title.placeholder='Scene title';title.style.width='100%';
  WORLDS.forEach(w=>{const o=document.createElement('option');o.value=w;o.textContent=w;world.append(o)});
  world.value=s.world;
  seconds.type='number';seconds.min='3';seconds.max='60';seconds.value=s.seconds||8;
  const cams=['wide','close','orbit','low','high','tracking','over_shoulder','dramatic','reveal'];
  cams.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;camera.append(o)});
  camera.value=cams.includes(s.camera)?s.camera:'wide';
  t.rows=10;t.style.width='100%';t.value=JSON.stringify({actors:s.actors,lines:s.lines||[],...(s.shots?{shots:s.shots}:{})},null,2);
  save.textContent='Save scene';re.textContent='♻ Regenerate scene';
  save.onclick=()=>{
   try{
    const edited=JSON.parse(t.value);
    const candidate={...s,title:title.value.trim()||`Scene ${i+1}`,world:world.value,seconds:Math.max(3,Math.min(60,Number(seconds.value)||8)),camera:camera.value,actors:edited.actors,lines:edited.lines,...(edited.shots?{shots:edited.shots}:{})};
    scenes[i]=parse({scenes:[candidate]})[0];
    render();status(`Scene ${i+1} saved.`);
   }catch(e){status('Save error: '+e.message)}
  };
  re.onclick=async()=>{
   re.disabled=true;status('Scene regenerate ho raha hai…');
   try{
    const edited={...s,title:title.value,world:world.value,seconds:Number(seconds.value)||8,camera:camera.value,actors:JSON.parse(t.value).actors,lines:JSON.parse(t.value).lines,...(JSON.parse(t.value).shots?{shots:JSON.parse(t.value).shots}:{})};
    scenes[i]=parse(await ask(`${rules()}\nStory: ${prompt_}\nRewrite only scene ${i+1}. Preserve story continuity. Current scene: ${JSON.stringify(edited)}. Return exactly one scene in {"scenes":[...]}.`))[0];
    render();status(`Scene ${i+1} regenerated.`);
   }catch(e){status(e.message);re.disabled=false}
  };
  d.append(h,title,world,seconds,camera,t,save,re);return d;
 }));
}
async function make(){
 if(generating||playing)return;
 const requestedPrompt=$('textVideoPrompt').value.trim();
 if(!requestedPrompt){status('Pehle story likho.');return}
 const resume=!!(scenes.length&&prompt_===requestedPrompt&&plannedTotal>scenes.length);
 if(!resume){
  prompt_=requestedPrompt;
  window.ACTIVE_MAP_SURVEY='';
  scenes=[];
  plannedTotal=0;
  render();
 }
 generationStop=false;
 generating=true;
 const btn=$('textVideoGenerate'),stop=$('textVideoStop'),startBtn=$('textVideoStart');
 btn.disabled=true;
 stop.disabled=false;
 startBtn.disabled=true;
 try{
  if(!plannedTotal){
   await surveyStoryMaps();
   status('AI Director story analyze kar raha hai…');
   const firstRaw=cleanJSON(await ask(
    `${rules()}\nYou are an AI movie director. Analyze the complete story and decide the natural number of scenes needed. Do not use a fixed scene count. Return JSON only: {"totalScenes":number,"scenes":[first batch]}. totalScenes must be an integer between 1 and 300. Generate exactly the first 3 scenes, or all scenes if totalScenes is below 3. Maintain story continuity. Use the surveyed maps and their actual locations. Story: ${prompt_}`
   ));
   const total=Number(firstRaw.totalScenes);
   if(!Number.isInteger(total)||total<1||total>300)
    throw new Error('AI ka scene count invalid hai.');
   plannedTotal=total;
   const first=parse(firstRaw);
   if(first.length!==Math.min(3,total))
    throw new Error('First scene batch incomplete hai.');
   scenes.push(...first);
   render();
  }
  while(scenes.length<plannedTotal&&!generationStop){
   const count=Math.min(3,plannedTotal-scenes.length);
   status(`AI Director: ${scenes.length}/${plannedTotal} scenes`);
   const context={
    previousScenes:scenes.slice(-8).map((x,i)=>({
     scene:scenes.length-Math.min(8,scenes.length)+i+1,
     title:x.title,world:x.world,seconds:x.seconds,
     camera:x.camera,actors:x.actors,lines:x.lines,shots:x.shots
    })),
    continuityRules:[
     'Continue immediately after the last scene.',
     'Never repeat completed events.',
     'Preserve character identity, relationships and positions.',
     'Resolve earlier events and maintain a logical ending.'
    ]
   };
   const raw=await ask(
    `${rules()}\nContinue the SAME movie. Already generated ${scenes.length} of ${plannedTotal} scenes. Generate exactly ${count} NEW scenes. Previous context: ${JSON.stringify(context)}. Preserve identities, relationships, locations and unresolved events. Continue the story naturally toward its ending. Full story: ${prompt_}. Return JSON only: {"scenes":[exactly ${count} scenes]}.`
   );
   const batch=parse(raw);
   if(batch.length!==count)
    throw new Error('Incomplete batch. Existing scenes safe hain.');
   scenes.push(...batch);
   render();
  }
  if(generationStop)
   status(`Generation stopped. ${scenes.length}/${plannedTotal} scenes saved. Generate Story dabakar resume karo.`);
  else if(scenes.length>=12){const total=scenes.reduce((n,s)=>n+(Number(s.seconds)||8),0);
   if(total<185){const k=185/total;scenes.forEach(s=>s.seconds=Math.round((Number(s.seconds)||8)*k*10)/10);render()}
   status(`AI Director complete: ${scenes.length} scenes, ${new Set(scenes.map(s=>s.world)).size} maps.`)}
  else
   status(`Sirf ${scenes.length} scenes bane, video 3 minute se chhota hoga. AI Director complete: ${scenes.length} scenes ready.`);
 }catch(e){
  render();
  status(e.message+` (${scenes.length} scenes saved).`);
 }finally{
  generating=false;
  btn.disabled=false;
  stop.disabled=!playing;
  startBtn.disabled=playing;
 }
}
const frames=(ms,step)=>new Promise(done=>{const t0=performance.now();(function f(n){const k=Math.min(1,(n-t0)/ms);if(!playing||k>=1)return done();step(k);requestAnimationFrame(f)})(t0)});
async function runScene(s){const st=S(),[w,inside]=s.world.split('_');st.setWorld(w);if(inside)(w==='horror'?st.enterHorrorInterior:st.enterSchoolInterior)();
 const cast=s.actors.filter(a=>st.heroes[a.id]),ids=cast.map(a=>a.id);
 const ext=st.imported&&s.actors.find(a=>a.id==='imported');st.importedOn=false;if(st.imported)st.imported.visible=!!ext;let extAct='';
 const extPlay=x=>{if(x!==extAct){extAct=x;st.importedOn=true;st.action(x);st.importedOn=false}};
 st.heroes.forEach((h,i)=>{if(h.onMap&&!ids.includes(i))st.removeHeroFromMap(i)});
 for(const a of cast){
  st.addHeroToMap(a.id);
  st.selectHero(a.id);
  if(ACTIONS.includes(a.action)&&!['talk','laugh'].includes(a.action))st.action(a.action);
  else st.heroes[a.id].action=a.action||'idle';
  if(['happy','sad','angry','surprised'].includes(a.emotion))st.emotion(a.emotion);
  st.heroes[a.id].root.position.set(a.x??0,0,a.z??0);
 }
 const hugTargets=new Map(),hugUsed=new Set();
 for(const a of cast){
  if(a.action!=="hug"||hugUsed.has(a.id))continue;
  const partner=cast.filter(b=>b.id!==a.id&&!hugUsed.has(b.id))
   .sort((u,v)=>Math.hypot((u.x??0)-(a.x??0),(u.z??0)-(a.z??0))-Math.hypot((v.x??0)-(a.x??0),(v.z??0)-(a.z??0)))[0];
  if(!partner)continue;
  const ax=a.x??0,az=a.z??0,bx=partner.x??0,bz=partner.z??0;
  let dx=bx-ax,dz=bz-az,dist=Math.hypot(dx,dz);
  if(dist<.01){dx=1;dz=0;dist=1}
  dx/=dist;dz/=dist;
  const cx=(ax+bx)/2,cz=(az+bz)/2,half=.68;
  hugTargets.set(a.id,{x:cx-dx*half,z:cz-dz*half,partner:partner.id});
  hugTargets.set(partner.id,{x:cx+dx*half,z:cz+dz*half,partner:a.id});
  hugUsed.add(a.id);hugUsed.add(partner.id);
 }
 const lines=s.lines||[],len=Math.max((s.seconds||8)*1000,lines.reduce((n,l)=>n+1500+l.text.length*90,0));let at=0,n=0;
 fade(st,1);await frames(len,k=>{window.shot={s,k};const c=new st.THREE.Vector3();
  if(ext){const m=Math.min(1,k*2),x=ext.x||0,z=ext.z||0,tx=ext.toX??x,tz=ext.toZ??z,moving=m<1&&(tx!==x||tz!==z),o=st.imported;
   o.position.set(x+(tx-x)*m,0,z+(tz-z)*m);o.rotation.y=moving?Math.atan2(tx-x,tz-z):0;c.add(o.position);
   const talking=window.speaking&&lines[n-1]?.id==='imported';extPlay(moving?(ext.action==='run'?'run':'walk'):talking?'talk':ACTIONS.includes(ext.action)?ext.action:'idle');
   o.traverse(q=>{for(const [key,i] of Object.entries(q.morphTargetDictionary||{}))if(/mouthopen|jawopen|viseme_aa/i.test(key))q.morphTargetInfluences[i]=talking?Math.min(1,(window.mouthLevel||0)*20):0})}
  for(const a of cast){
   const h=st.heroes[a.id],m=Math.min(1,k*2),x=a.x??0,z=a.z??0,tx=a.toX??x,tz=a.toZ??z,moving=m<1&&(tx!==x||tz!==z),hp=hugTargets.get(a.id);
   if(hp){
    h.root.position.x=x+(hp.x-x)*m;
    h.root.position.z=z+(hp.z-z)*m;
    const other=hugTargets.get(hp.partner);
    h.action='hug';
    h.root.rotation.y=other?Math.atan2(other.x-h.root.position.x,other.z-h.root.position.z):0;
   }else{
    h.root.position.x=x+(tx-x)*m;h.root.position.z=z+(tz-z)*m;
    h.action=moving?(a.action==='run'?'run':'walk'):h.talkUntil>performance.now()?'talk':ACTIONS.includes(a.action)?a.action:'idle';
    h.root.rotation.y=moving?Math.atan2(tx-x,tz-z):0;
   }
   c.add(h.root.position)
  }
  c.divideScalar(cast.length+(ext?1:0)||1);
  const l=lines[n];if(l&&k*len>=at&&!window.speaking){if(ids.includes(l.id)){st.selectHero(l.id);st.speak(l.text)}else if(ext&&l.id==='imported'){speechSynthesis.speak(new SpeechSynthesisUtterance(l.text))}at+=1500+l.text.length*90;n++}
  const size=new st.THREE.Box3();cast.forEach(a=>size.expandByObject(st.heroes[a.id].root));if(ext)size.expandByObject(st.imported);const tall=size.isEmpty()?10:size.max.y-size.min.y;
  // AI cinematic director: every shot has continuous camera movement.
  const mode=String(s.camera||'wide').toLowerCase();
  const phase=k*Math.PI*2;
  let d=tall*4.2,height=tall*1.5,ang=0,side=0;
  if(mode==='close'){d=tall*2.05;height=tall*.95;ang=Math.sin(phase)*.18}
  else if(mode==='wide'){d=tall*5.5;height=tall*2.1;ang=Math.sin(phase*.5)*.24;side=Math.sin(phase*.5)*tall*.22}
  else if(mode==='orbit'){d=tall*4.1;height=tall*1.6;ang=phase}
  else if(mode==='low'){d=tall*3.3;height=tall*.38;ang=Math.sin(phase*.5)*.3}
  else if(mode==='high'){d=tall*4.2;height=tall*5;ang=Math.sin(phase*.5)*.2}
  else if(mode==='tracking'){d=tall*3.2;height=tall*1.45;ang=-.48+k*.96;side=Math.sin(phase)*tall*.18}
  else if(mode==='over_shoulder'){d=tall*2.7;height=tall*1.25;side=tall*(1.05+Math.sin(phase)*.12);ang=.45+Math.sin(phase*.5)*.12}
  else if(mode==='dramatic'){d=tall*2.8;height=tall*2.8;ang=-.55+Math.sin(phase)*.24}
  else if(mode==='reveal'){d=tall*(6.1-1.15*k);height=tall*(3.35-.45*k);ang=(k-.5)*1.05}
  const dolly=mode==='reveal'?1:1-.055*Math.sin(k*Math.PI);
  d*=dolly;
  const targetY=c.y+tall*.62;
  const desired=new st.THREE.Vector3(
   c.x+Math.sin(ang)*d+Math.cos(ang)*side,
   targetY+height-tall*.62,
   c.z+Math.cos(ang)*d-Math.sin(ang)*side
  );
  st.camera.position.lerp(desired,.22);
  st.camera.lookAt(c.x+Math.sin(phase*.5)*tall*.035,targetY,c.z+Math.cos(phase*.5)*tall*.035);
  fade(st,Math.max(0,1-k*len/600,1-(1-k)*len/600))});
 while(playing&&window.speaking)await new Promise(r=>setTimeout(r,100));
 for(const a of cast){st.selectHero(a.id);st.action('idle')}}
let veil;function fade(st,o){const T=st.THREE,cam=st.camera;
 if(!veil){veil=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({color:0,transparent:true,depthTest:false,depthWrite:false,fog:false}));veil.renderOrder=999;veil.frustumCulled=false}
 let root=st.heroes[0].root;while(root.parent)root=root.parent;if(veil.parent!==root)root.add(veil);
 veil.material.opacity=o;veil.visible=o>0;veil.quaternion.copy(cam.quaternion);veil.position.copy(cam.position).add(new T.Vector3(0,0,-(cam.near+.5)).applyQuaternion(cam.quaternion))}
async function play(rec){if(playing||!scenes.length)return status('Pehle scenes banao.');playing=true;window.moviePlaying=true;window.aiShoot=true;$('textVideoStop').disabled=false;$('textVideoStart').disabled=true;
 try{if(rec){S().startRecording();if(!S().recording)throw new Error('Recording start nahi hui.')}for(const [i,s] of scenes.entries()){if(!playing)break;status(`Scene ${i+1}/${scenes.length}`);await runScene(s)}status('Done')}
 catch(e){status(e.message)}playing=false;window.moviePlaying=false;window.aiShoot=false;$('textVideoStop').disabled=true;$('textVideoStart').disabled=false;if(veil)veil.visible=false;if(rec&&S().recording)S().stopRecording()}
const aiPlay=$('aiPlay'),aiRec=$('aiRec');if(aiPlay)aiPlay.onclick=()=>play(false);if(aiRec)aiRec.onclick=()=>play(true);preview.onclick=()=>play(false);
if(A)addEventListener('click',e=>{const id=e.target.closest?.('button')?.id;
 if(!['textVideoGenerate','textVideoStart','textVideoStop'].includes(id))return;e.stopImmediatePropagation();
 if(id==='textVideoGenerate')make();
 else if(id==='textVideoStart')play(true);
 else{
  if(generating){generationStop=true;status('Generation stop ho rahi hai. Current AI batch complete hone do…')}
  if(playing){playing=false;speechSynthesis.cancel()}
 }},true);
