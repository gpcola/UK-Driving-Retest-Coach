import { HazardClip } from '../types/coach';

export const HAZARD_CLIPS: HazardClip[] = [
  {
    id: 'clip-1',
    title: 'Parked Bus Near Zebra Crossing',
    roadType: '30 mph Urban High Street',
    speedMph: 28,
    durationSec: 18,
    windowStartSec: 7.2,
    windowEndSec: 12.2,
    description:
      'You approach a stationary double-decker bus blocking the left kerb just ahead of a Belisha-beacon zebra crossing.',
    coachingTip:
      'Spot the shadow and legs emerging past the front offside corner of the bus as it becomes a developing hazard—not merely when you first see a parked bus.',
    contrast1987:
      'Experienced drivers often click the moment they see a bus 200 yards away (scoring 0) OR assume pedestrians will check before stepping out.',
    scenarioKey: 'bus-zebra',
  },
  {
    id: 'clip-2',
    title: 'Cyclist Approaching Parked Delivery Van',
    roadType: '30 mph Residential Avenue',
    speedMph: 26,
    durationSec: 18,
    windowStartSec: 6.5,
    windowEndSec: 11.5,
    description:
      'A cyclist ahead rides near the kerb approaching a parked van whose driver door begins to ajar while the cyclist glances right to pull out.',
    coachingTip:
      'Click as the cyclist looks over their right shoulder and moves out toward the centre of your lane to clear the van door zone (Rule 163: 1.5m clearance).',
    contrast1987:
      '1980s drivers were rarely trained to anticipate cyclists swinging wide for "door zones" or taking primary position centrally.',
    scenarioKey: 'cyclist-door',
  },
  {
    id: 'clip-3',
    title: 'Car Emerging from Hedged Side Road',
    roadType: '40 mph Suburban Link Road',
    speedMph: 38,
    durationSec: 18,
    windowStartSec: 8.0,
    windowEndSec: 13.0,
    description:
      'A silver hatchback edges past a tall hedge at a T-junction on the left, creeping beyond the give-way lines into your carriageway.',
    coachingTip:
      'Do not click simply because a side-road junction sign appears. Wait until the nose of the car creeps past the give-way markings and wheels keep rolling.',
    contrast1987:
      'Tests patience against premature clicking on static junctions while sharpening reaction to creeping drivers.',
    scenarioKey: 'side-road-merge',
  },
  {
    id: 'clip-4',
    title: 'Slow Tractor on Rural NSL Road',
    roadType: '60 mph National Speed Limit Country Road',
    speedMph: 52,
    durationSec: 18,
    windowStartSec: 6.8,
    windowEndSec: 11.8,
    description:
      'Rounding a gentle bend on a single-carriageway rural road, you close rapidly on a wide tractor displaying a left indicator before swinging wide right to enter a farm gate.',
    coachingTip:
      'Click as the tractor slows and swings right before turning left—a classic rural trap if you start an overtake.',
    contrast1987:
      'Modern wide farm machinery frequently swings opposite to its turn; never overtake a slow tractor near a field entrance.',
    scenarioKey: 'rural-tractor',
  },
  {
    id: 'clip-5',
    title: 'Child Near Ice Cream Van',
    roadType: '20 mph Residential Zone',
    speedMph: 19,
    durationSec: 18,
    windowStartSec: 7.5,
    windowEndSec: 12.5,
    description:
      'An ice cream van is parked with amber beacons flashing on the left; a child holding a cone runs out from behind the van toward the opposite pavement.',
    coachingTip:
      'Wait until the child steps toward the road edge/rear bumper—clicking when the van first appears in the distance scores 0.',
    contrast1987:
      '20 mph residential zones are widespread in 2026; DVSA expects early scanning underneath parked vans for feet and movement.',
    scenarioKey: 'ice-cream-van',
  },
  {
    id: 'clip-6',
    title: 'Wet Dual Carriageway Sudden Braking',
    roadType: '70 mph Wet Dual Carriageway',
    speedMph: 66,
    durationSec: 18,
    windowStartSec: 7.0,
    windowEndSec: 12.0,
    description:
      'Steady rain and spray reduce visibility ahead; traffic two cars in front suddenly illuminates brake lights and hazard flashers as a lane narrows.',
    coachingTip:
      'Click as the brake lights ripple forward in the spray, doubling your normal dry-weather following gap to 4 seconds.',
    contrast1987:
      'High-intensity LED brake lights and emergency brake-force hazard flashers appear instantly—react to the developing queue, not the rain alone.',
    scenarioKey: 'wet-dual-braking',
  },
  {
    id: 'clip-7',
    title: 'Smart Motorway Red X & Stranded Car',
    roadType: '70 mph Smart Motorway (ALR)',
    speedMph: 68,
    durationSec: 18,
    windowStartSec: 6.4,
    windowEndSec: 11.4,
    description:
      'Overhead gantry switches to a Red X over Lane 1 while a car with hazard lights sits stationary ahead and vehicles in Lane 1 start merging sharply into Lane 2.',
    coachingTip:
      'Respond when the Red X activates and Lane 1 vehicles signal/move across into your path.',
    contrast1987:
      'Smart motorways without hard shoulders did not exist in 1987; spotting early Red X transitions and lateral merges is vital.',
    scenarioKey: 'smart-motorway-redx',
  },
  {
    id: 'clip-8',
    title: 'Horse & Rider Around Blind Bend',
    roadType: '50 mph Narrow Country Lane',
    speedMph: 44,
    durationSec: 18,
    windowStartSec: 7.8,
    windowEndSec: 12.8,
    description:
      'Approaching a blind left curve bordered by hedgerows, a rider in hi-vis clothing appears on horseback walking away from you in the lane.',
    coachingTip:
      'Click immediately as the hi-vis rider comes into view round the bend, preparing to drop below 10 mph and pass at 2 metres+ (Rule 215).',
    contrast1987:
      'Rule H2 & Rule 215 require dropping below 10 mph and giving 2 metres—dramatically slower and wider than 1980s habits.',
    scenarioKey: 'horse-rider-bend',
  },
];
