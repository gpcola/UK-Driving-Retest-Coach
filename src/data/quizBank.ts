import { QuizQuestion } from '../types/coach';

export const CURATED_DELTA_QUIZ_BANK: QuizQuestion[] = [
  // Hierarchy (H1-H3)
  {
    id: 'h-1',
    category: 'Hierarchy (H1-H3)',
    question:
      'You are about to turn left from a main road into a residential side road. A pedestrian is standing on the pavement waiting to cross the side road. What does the 2022 Highway Code update require?',
    options: [
      'You should give way and allow the pedestrian to cross before turning in',
      'You have priority because you are already on the carriageway; proceed carefully',
      'Only stop if the pedestrian has already stepped off the kerb onto the road',
      'Flash your headlights to invite them across while keeping rolling',
    ],
    correctIndex: 0,
    explanation2026:
      'Under Rule H2 (introduced January 2022), at a junction you should give way to pedestrians crossing or waiting to cross a road into which or from which you are turning.',
    habit1987Contrast:
      'In 1987, drivers only had to give way once a pedestrian had already stepped onto the road. Continuing to turn across a waiting pedestrian today triggers a Serious Fault on a practical test.',
    highwayCodeRef: 'Rule H2',
  },
  {
    id: 'h-2',
    category: 'Hierarchy (H1-H3)',
    question:
      'You are driving at 30 mph on an urban road and want to overtake a cyclist. What minimum lateral clearance must you leave?',
    options: [
      'At least 1.5 metres (about a car width) and even more above 30 mph',
      'At least 0.5 metres provided you slow to 20 mph',
      'Roughly 1 metre, matching the width of a typical cycle lane',
      'Any safe gap where your wing mirror will not strike the handlebar',
    ],
    correctIndex: 0,
    explanation2026:
      'Rule 163 specifies leaving at least 1.5 metres when overtaking cyclists at speeds up to 30 mph, and giving them more space when driving at higher speeds.',
    habit1987Contrast:
      'In the 1980s, squeezing past cyclists within the same lane was common practice and no fixed metric distance existed in the Highway Code.',
    highwayCodeRef: 'Rule 163 & Rule H1',
  },
  {
    id: 'h-3',
    category: 'Hierarchy (H1-H3)',
    question:
      'You have parked parallel to the kerb and are about to open your driver door. How does the modern Highway Code advise you to open it?',
    options: [
      'Use the "Dutch Reach" — open the door with your left hand (the hand furthest from the door)',
      'Open it slightly with your right hand and listen for approaching traffic',
      'Check only the door mirror, then push the door open quickly to exit promptly',
      'Switch on your hazard warning lights before opening the door',
    ],
    correctIndex: 0,
    explanation2026:
      'Rule 239 recommends the Dutch Reach: opening the door with the hand on the opposite side (left hand for a UK driver) naturally turns your head and shoulders to check the blind spot for cyclists.',
    habit1987Contrast:
      '1980s instruction simply advised checking mirrors before opening the door with the right hand, without the deliberate shoulder-turn technique.',
    highwayCodeRef: 'Rule 239',
  },
  {
    id: 'h-4',
    category: 'Hierarchy (H1-H3)',
    question:
      'You come across a horse and rider on a rural road. What are the updated Highway Code passing guidelines?',
    options: [
      'Slow down to under 10 mph and pass with at least 2 metres of clearance',
      'Pass at up to 25 mph with at least 1.5 metres clearance to minimise time alongside',
      'Give one short pip on the horn from 50 yards back so the rider knows you are there',
      'Rev gently in a lower gear so the horse hears your approach smoothly',
    ],
    correctIndex: 0,
    explanation2026:
      'Rule 215 mandates passing horses at speeds under 10 mph, leaving at least 2 metres (6.5 feet) of space, and avoiding sounding the horn or revving.',
    habit1987Contrast:
      'The 1987 Highway Code warned to pass horses "wide and slowly" without enforceable numeric thresholds of 10 mph and 2 metres.',
    highwayCodeRef: 'Rule 215',
  },

  // Smart Motorways
  {
    id: 'sm-1',
    category: 'Smart Motorways',
    question:
      'On a smart motorway, an overhead gantry displays a flashing amber warning followed by a red X above Lane 1. What must you do?',
    options: [
      'Move out of Lane 1 safely as soon as possible; driving under a red X is illegal',
      'Continue in Lane 1 at 40 mph until you physically see the obstruction ahead',
      'Use Lane 1 only if you are leaving at the next exit slip road within half a mile',
      'Stay in Lane 1 with hazard warning lights on until traffic merges',
    ],
    correctIndex: 0,
    explanation2026:
      'A red X indicates a closed lane due to an incident, debris, or stranded vehicle. Automatic gantry cameras enforce it with a £100 fine and 3 penalty points.',
    habit1987Contrast:
      'Smart motorways and gantry camera enforcement for red X signals did not exist in 1987; old matrix signs only gave advisory warnings or lane arrows.',
    highwayCodeRef: 'Rule 258',
  },
  {
    id: 'sm-2',
    category: 'Smart Motorways',
    question:
      'You are driving on a Dynamic Hard Shoulder smart motorway. The overhead gantry above the hard shoulder is completely blank, and a solid white line separates it from Lane 1. Can you use it?',
    options: [
      'No — it is currently a normal emergency hard shoulder and must not be driven in',
      'Yes — during daytime hours all smart motorway hard shoulders act as running lanes',
      'Yes — if you are overtaking slower lorries on the inside',
      'Only if the variable speed limit is set to 70 mph',
    ],
    correctIndex: 0,
    explanation2026:
      'On a dynamic hard shoulder scheme, you may ONLY drive in the hard shoulder when a mandatory speed limit is displayed directly above it (and even then, obey any red X). When blank, it is emergency-only.',
    habit1987Contrast:
      'In 1987, a hard shoulder was never used as a live running lane outside roadwork contraflows.',
    highwayCodeRef: 'Rule 263 & Rule 270',
  },
  {
    id: 'sm-3',
    category: 'Smart Motorways',
    question:
      'Your car develops a mechanical fault on an All-Lane Running smart motorway with no continuous hard shoulder. You manage to reach an orange-surfaced Emergency Area (EA). What should you do after stopping?',
    options: [
      'Exit via the passenger door if safe, stand behind the safety barrier, and call Highways England using the orange SOS phone',
      'Stay belted inside the vehicle with the engine idling until National Highways spots you on CCTV',
      'Walk back 45 metres along the live lane to place your red warning triangle',
      'Switch on fog lights and rejoin Lane 1 as soon as a gap appears without calling anyone',
    ],
    correctIndex: 0,
    explanation2026:
      'In an Emergency Area, exit away from traffic, wait behind the crash barrier, and always use the free SOS roadside telephone (which pinpoints your exact bay) before trying to rejoin—National Highways will close Lane 1 for you.',
    habit1987Contrast:
      'In 1987, every motorway had a continuous hard shoulder and warning triangles were frequently discussed; today triangles must NEVER be placed on a motorway.',
    highwayCodeRef: 'Rule 275 & Rule 277',
  },
  {
    id: 'sm-4',
    category: 'Smart Motorways',
    question:
      'What does a variable speed limit displayed inside a red circle on a smart motorway gantry mean?',
    options: [
      'A legally enforceable maximum speed limit monitored by HADECS cameras',
      'An advisory recommended speed for heavy goods vehicles only',
      'A temporary speed limit that expires after 1 mile if no repeaters appear',
      'A warning that roadworks start 800 yards ahead',
    ],
    correctIndex: 0,
    explanation2026:
      'A number enclosed in a red ring on a gantry is a mandatory legal limit. It remains in force until another sign cancels it or the National Speed Limit sign appears.',
    habit1987Contrast:
      '1987 motorway matrix boards displayed amber flashing advisory speeds (no red ring), which were not directly camera-enforced.',
    highwayCodeRef: 'Rule 258',
  },

  // Modern Roundabouts
  {
    id: 'mr-1',
    category: 'Modern Roundabouts',
    question:
      'You enter a large multi-lane "spiral" roundabout from the middle lane. As you travel around the island, you notice the lane markings curve gradually outward toward the left. What should you do?',
    options: [
      'Follow the spiral lane markings naturally outward without cutting across adjacent lanes',
      'Hug the central island tightly until you pass the exit before yours, then cut across two lanes',
      'Straddle the broken white line so traffic behind knows you are continuing around',
      'Stop on the roundabout if you realise your exit lane is moving outward',
    ],
    correctIndex: 0,
    explanation2026:
      'Spiral roundabouts are engineered so choosing the correct entry lane automatically guides you out to your exit without needing a late lane change.',
    habit1987Contrast:
      'In 1987, almost all UK roundabouts had concentric circles where drivers hugged the centre and swung left late; hugging the inside on a spiral roundabout causes side-swipe collisions.',
    highwayCodeRef: 'Rule 186',
  },
  {
    id: 'mr-2',
    category: 'Modern Roundabouts',
    question:
      'Approaching a large traffic-light-controlled roundabout, the lights turn green for your entry, but traffic on the roundabout ahead is queued back across your path. What should you do?',
    options: [
      'Wait behind the stop line until there is space to clear the junction without blocking cross-traffic',
      'Proceed onto the roundabout immediately because a green light gives absolute right of way',
      'Enter halfway onto the yellow box junction and wait for the next phase',
      'Sound your horn so vehicles on the roundabout clear space for you',
    ],
    correctIndex: 0,
    explanation2026:
      'Green means proceed ONLY if your path is clear. Entering a signalised roundabout when your exit or circulating space is blocked risks gridlocking the junction and causing a Serious Fault.',
    habit1987Contrast:
      'Part-time and full-time signalised roundabouts were rare in 1987; many experienced drivers react solely to green lights rather than checking exit space.',
    highwayCodeRef: 'Rule 176 & Rule 185',
  },
  {
    id: 'mr-3',
    category: 'Modern Roundabouts',
    question:
      'At a roundabout with two lanes on approach and no special lane arrows, a cyclist is riding steadily in the outer lane heading past your exit. How should you respond?',
    options: [
      'Stay back and give priority to the cyclist; do not cut across their path to exit',
      'Overtake the cyclist on the inside and exit smoothly ahead of them',
      'Expect the cyclist to dismount or give way to motor vehicles exiting',
      'Indicate left firmly so the cyclist stops to let you through',
    ],
    correctIndex: 0,
    explanation2026:
      'Under Rule 186 & Rule H3, cyclists often stay in the left-hand lane even when going all the way round. Motorists must not cut across cyclists when exiting or changing lanes.',
    habit1987Contrast:
      'The 2022 Highway Code explicitly reinforces cyclist priority on roundabouts (Rule H3), penalising drivers who turn left across an outer-lane cyclist.',
    highwayCodeRef: 'Rule H3 & Rule 186',
  },
  {
    id: 'mr-4',
    category: 'Modern Roundabouts',
    question:
      'You are already on a multi-lane roundabout and realise you are in the wrong lane for your intended exit. What is the safest action for the DVSA practical test?',
    options: [
      'Follow your current lane safely off the exit it leads to (or go all the way round if safe), then reroute calmly',
      'Brake sharply on the roundabout and indicate across two lanes to catch your exit',
      'Reverse a few feet if traffic behind has stopped',
      'Ignore the sat nav and cross solid chevron markings to reach the slip road',
    ],
    correctIndex: 0,
    explanation2026:
      'Examiners never fail you for taking a wrong turning safely. Late lane swerves across busy roundabout lanes almost always result in a Serious or Dangerous Fault.',
    habit1987Contrast:
      'Experienced drivers often rely on assertive late lane swaps; on a modern practical test with sat nav, safely going the wrong way is explicitly passable.',
    highwayCodeRef: 'DVSA Independent Driving Standard',
  },

  // Modern Manoeuvres
  {
    id: 'mm-1',
    category: 'Modern Manoeuvres',
    question:
      'Which combination of reversing manoeuvres can be examined on the modern 2026 UK Practical Driving Test?',
    options: [
      'Pull up on the right & reverse 2 car lengths, parallel park, forward bay park, or reverse bay park',
      'Three-point turn in the road and reversing around a left-hand corner',
      'Emergency reverse into a side street and hill-start parallel park only',
      'Reversing around a corner using only the passenger door mirror',
    ],
    correctIndex: 0,
    explanation2026:
      'Since December 2017, the DVSA dropped reversing around a corner and the turn-in-the-road (3-point turn), replacing them with pulling up on the right & reversing 2 car lengths and forward bay parking (alongside reverse bay & parallel park).',
    habit1987Contrast:
      'In 1987, every candidate practised the 3-point turn and reversing round a corner; pulling up on the right-hand side against traffic was strictly discouraged in 1980s lessons!',
    highwayCodeRef: 'DVSA Practical Test Manoeuvres',
  },
  {
    id: 'mm-2',
    category: 'Modern Manoeuvres',
    question:
      'During the "pull up on the right-hand side of the road and reverse 2 car lengths" manoeuvre, what must you do before moving forward again to rejoin your side of the road?',
    options: [
      'Carry out full all-round observations including blind spots ahead and behind, then signal if needed before crossing back safely',
      'Keep your right indicator flashing continuously throughout the entire reverse',
      'Rely solely on your reversing camera and rear-view mirror so you keep both hands on the wheel',
      'Sound your horn twice before pulling across the oncoming lane',
    ],
    correctIndex: 0,
    explanation2026:
      'Because you are facing oncoming traffic on the right, you must wait for a safe gap, perform a 6-point check (both blind spots, mirrors, and ahead), and never force oncoming vehicles or cyclists to slow down.',
    habit1987Contrast:
      'This manoeuvre did not exist in 1987. Also, relying solely on modern reversing cameras without physical shoulder checks fails the DVSA observation standard.',
    highwayCodeRef: 'Rule 202 & DVSA Manoeuvre Guide',
  },
  {
    id: 'mm-3',
    category: 'Modern Manoeuvres',
    question:
      'When performing a reverse bay park in a car park, if a pedestrian walks behind your car while you are moving, what must you do?',
    options: [
      'Stop immediately, keep checking all around, and wait until the pedestrian is completely clear before resuming',
      'Slow to a crawl and continue reversing slowly so they step aside',
      'Tap the horn gently and watch them on the reversing screen',
      'Keep moving if your reversing sensors are only beeping slowly',
    ],
    correctIndex: 0,
    explanation2026:
      'Failure to stop for a pedestrian or approaching car in a car park during a bay park is an instant Serious or Dangerous Fault. Effective 360-degree observation must be continuous.',
    habit1987Contrast:
      'In 1987, bay parking in public car parks was not part of the driving test; examiners now test real car park awareness.',
    highwayCodeRef: 'Rule 201 & Rule 202',
  },
  {
    id: 'mm-4',
    category: 'Modern Manoeuvres',
    question:
      'During Independent Driving on the practical test (20 minutes), how are directions usually given today?',
    options: [
      'Mostly by following a dashboard sat nav provided by the examiner (about 4 out of 5 tests), or road signs',
      'By memorising a paper map shown by the examiner at the start of the test',
      'Only by the examiner calling out left and right at every junction',
      'By following a lead test car ahead',
    ],
    correctIndex: 0,
    explanation2026:
      'Around 80% of practical tests require following a sat nav pre-programmed by the examiner for ~20 minutes; the remaining 20% follow traffic signs.',
    habit1987Contrast:
      'Independent driving and sat navs did not exist in 1987. Candidates today must glance briefly at the sat nav without losing lane discipline or mirror checks.',
    highwayCodeRef: 'DVSA Independent Driving',
  },

  // Eco & EV / Signs
  {
    id: 'ee-1',
    category: 'Eco & EV / Signs',
    question:
      'You are approaching a quiet residential street driving a modern hybrid or electric vehicle (EV) at 12 mph. Why must you take extra care around pedestrians?',
    options: [
      'EVs and hybrids at low speed are nearly silent, so pedestrians may not hear you approaching',
      'EVs have significantly longer braking distances at speeds under 15 mph',
      'Regenerative braking disables your brake lights below 15 mph',
      'AVAS sound generators automatically mute when you use indicators',
    ],
    correctIndex: 0,
    explanation2026:
      'Even with Acoustic Vehicle Alerting Systems (AVAS), EVs and hybrids are far quieter than 1980s petrol engines, making pedestrians—especially visually impaired people—less aware of your presence.',
    habit1987Contrast:
      'In 1987, noisy carburetted engines and exhausts alerted pedestrians automatically; silent drivetrains require heightened anticipation.',
    highwayCodeRef: 'Rule 206 & Eco-Safe Driving',
  },
  {
    id: 'ee-2',
    category: 'Eco & EV / Signs',
    question:
      'You see a white rectangular road sign with a green circular badge reading "CAZ" or a clean-air cloud symbol entering a city centre. What does it indicate?',
    options: [
      'A Clean Air Zone / Low Emission Zone where older higher-emission vehicles may face a daily charge',
      'A free electric vehicle rapid-charging bay ahead',
      'A temporary 20 mph school street open only to buses',
      'A countryside eco-route suitable for heavy goods vehicles',
    ],
    correctIndex: 0,
    explanation2026:
      'Clean Air Zones (CAZ) and Ultra Low Emission Zones (ULEZ) use ANPR cameras to charge vehicles that do not meet modern Euro emissions standards.',
    habit1987Contrast:
      'Emission zones, Euro standards, and ANPR congestion/clean air signage did not exist in the 1980s.',
    highwayCodeRef: 'Traffic Signs Regulations (CAZ/LEZ)',
  },
  {
    id: 'ee-3',
    category: 'Eco & EV / Signs',
    question:
      'Which driving technique best reflects modern DVSA "Eco-Safe Driving" principles assessed on the practical test?',
    options: [
      'Anticipate hazards early, ease off the accelerator in gear to use engine braking, and avoid unnecessary harsh acceleration',
      'Coast in neutral (clutch down or out of gear) down long hills to save fuel',
      'Keep the engine in first or second gear until 4,500 rpm to warm the catalytic converter',
      'Switch off the engine manually whenever slowing below 10 mph toward red lights',
    ],
    correctIndex: 0,
    explanation2026:
      'Modern fuel-injected cars cut fuel supply completely when coasting *in gear* with the foot off the throttle. Coasting in neutral reduces control and is a driving/serious fault on test.',
    habit1987Contrast:
      'Many 1980s drivers were taught (or picked up the habit) to slip into neutral approaching lights; modern DVSA marks coasting as loss of vehicle control.',
    highwayCodeRef: 'Rule 122 & DVSA Eco-Safe Driving',
  },
  {
    id: 'ee-4',
    category: 'Eco & EV / Signs',
    question:
      'You approach a pedestrian crossing with a tactile kerb, no flashing amber phase, and a green/red pedestrian symbol mounted on the near-side push-button box rather than across the road. What crossing is this?',
    options: [
      'A Puffin crossing — kerbside sensors extend green time until pedestrians finish crossing',
      'A Pelican crossing — always flashes amber after red',
      'A Toucan crossing — strictly for cyclists only',
      'A Pegasus crossing — exclusively for agricultural vehicles',
    ],
    correctIndex: 0,
    explanation2026:
      'Puffin crossings (introduced in the 1990s) place the red/green pedestrian signal on the near side so pedestrians watch oncoming traffic, and use kerb/on-crossing sensors so there is no flashing amber phase.',
    habit1987Contrast:
      'In 1987, only Zebra and Pelican crossings were standard; Puffin and Toucan crossings were introduced in the 1990s.',
    highwayCodeRef: 'Rule 196 (Puffin Crossings)',
  },
];
