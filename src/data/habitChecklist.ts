import { HabitItem } from '../types/coach';

export const HABIT_CHECKLIST_ITEMS: HabitItem[] = [
  // Observations
  {
    id: 'obs-1',
    group: 'observations',
    title: '6-Point Blind-Spot Check Before Moving Off',
    detail:
      'Left blind spot, left mirror, interior mirror, road ahead, right mirror, and right over-the-shoulder blind spot immediately before releasing the handbrake.',
    habit1987Trap:
      'Experienced drivers frequently check only the right door mirror and miss cyclists or pedestrians near either rear quarter.',
  },
  {
    id: 'obs-2',
    group: 'observations',
    title: 'Interior + Door Mirror Before Every Signal, Brake, or Lane Change',
    detail:
      'Always follow Mirror -> Signal -> Position -> Speed -> Look (MSPSL) before touching the brake or indicator stalk.',
    habit1987Trap:
      'Signalling first and checking mirrors while already drifting into a turn or braking before checking the centre mirror triggers Driving/Serious Faults.',
  },
  {
    id: 'obs-3',
    group: 'observations',
    title: 'Re-Check Blind Spots After Any Pause or Manoeuvre',
    detail:
      'If you stop at traffic lights, pause mid-parallel-park, or wait behind a cyclist, repeat your shoulder blind-spot checks before moving again.',
    habit1987Trap:
      'Doing one check at the start of a manoeuvre and staring only at the reversing screen is a top cause of test failure.',
  },
  {
    id: 'obs-4',
    group: 'observations',
    title: 'Active Pedestrian Scan at Side-Road Junctions (Rule H2)',
    detail:
      'Check pavements on both sides of side roads you are turning into or out of, and stop smoothly to let waiting pedestrians cross.',
    habit1987Trap:
      'Turning across a pedestrian waiting on the kerb was normal in 1987; under 2022–2026 rules it risks an instant Serious Fault.',
  },

  // Control
  {
    id: 'ctrl-1',
    group: 'control',
    title: 'Zero Coasting in Neutral or Clutch-Down',
    detail:
      'Keep the car in gear all the way down to near-stopping speed; only depress the clutch just before the engine would stall.',
    habit1987Trap:
      'Slipping into neutral down hills or holding the clutch down 50 yards before a junction reduces engine braking and marks as a Control fault.',
  },
  {
    id: 'ctrl-2',
    group: 'control',
    title: 'Smooth Steering Without Aggressive Hand-Crossing or One-Handed Palming',
    detail:
      'Use controlled push-pull or calm hand-over-hand steering with both hands on the wheel (approx 10-to-2 or quarter-to-3) except when shifting gears.',
    habit1987Trap:
      'Palming the wheel one-handed in car parks or resting an elbow on the windowsill looks casual to an examiner and can lose control.',
  },
  {
    id: 'ctrl-3',
    group: 'control',
    title: 'Clean Gear Selection & Block Downshifting',
    detail:
      'Brake smoothly to the right speed in your current gear, then select the appropriate gear once (e.g., 5th -> 3rd or 4th -> 2nd) without rushing through every gear.',
    habit1987Trap:
      'Using the gearbox to slow the car ("brakes to slow, gears to go" is the modern rule—in 1987 sequential gear-braking was often taught).',
  },
  {
    id: 'ctrl-4',
    group: 'control',
    title: 'Make Progress Without Tailgating (2-Second Dry / 4-Second Wet Rule)',
    detail:
      'Reach the safe speed limit promptly on NSL roads and dual carriageways without timid crawling or sitting under 2 seconds behind traffic.',
    habit1987Trap:
      'Over-cautious crawling at 38 mph in a clear 60 mph zone causes "Progress - Undue Hesitation" faults.',
  },

  // Navigation & Sat Nav
  {
    id: 'nav-1',
    group: 'navigation',
    title: 'Follow Sat Nav by Voice + Quick Glance Only',
    detail:
      'Listen to voice prompts and take sub-second glances on straight stretches; never stare at the screen through roundabouts.',
    habit1987Trap:
      'Focusing on the sat nav map instead of road signs and lane arrows causes missed spiral markings.',
  },
  {
    id: 'nav-2',
    group: 'navigation',
    title: 'Accept Wrong Turns Calmly Without Late Lane Swaps',
    detail:
      'If you realise you are in the wrong lane, stay committed safely to that lane and let the examiner or sat nav reroute you.',
    habit1987Trap:
      'Swinging late across solid lines or forcing another driver to brake to stay on route causes an instant Serious Fault.',
  },
  {
    id: 'nav-3',
    group: 'navigation',
    title: 'Cancel Residual Indicators After Lane Changes & Roundabouts',
    detail:
      'Check the green dashboard arrow after slight bends or gentle roundabout exits so you do not leave an indicator flashing misleadingly.',
    habit1987Trap:
      'Soft lane changes often fail to self-cancel modern indicator stalks, misleading waiting side-road drivers.',
  },
  {
    id: 'nav-4',
    group: 'navigation',
    title: 'Obey 20 mph Zones, Speed Cameras & Bus Lane Times',
    detail:
      'Scan entry signs for 20 mph limits and read blue bus-lane time plates carefully—driving in an active bus lane is a Serious Fault.',
    habit1987Trap:
      '20 mph residential zones and widespread camera-enforced bus lanes were uncommon in 1987.',
  },

  // Legal Test-Day Car Checklist
  {
    id: 'car-1',
    group: 'test-day-car',
    title: 'Compliant L-Plates Fitted Front and Rear',
    detail:
      'Clean, regulation-size red L-plates on white background securely mounted front and rear (D-plates optional in Wales).',
    habit1987Trap:
      'Magnetic L-plates blown off at dual carriageway speed or placed inside tinted rear glass can cancel the test at the test centre.',
  },
  {
    id: 'car-2',
    group: 'test-day-car',
    title: 'Extra Interior Rear-View Mirror Fitted for the Examiner',
    detail:
      'Suction-cup extra interior mirror positioned cleanly on the windscreen so the examiner has a clear rear view.',
    habit1987Trap:
      'Own cars brought to test without an examiner mirror will be refused before leaving the car park!',
  },
  {
    id: 'car-3',
    group: 'test-day-car',
    title: 'Tyres >= 1.6mm Tread, Correct Pressures, Zero Cuts or Bulges',
    detail:
      'Check all 4 road tyres (plus spare/repair kit) across central three-quarters; inspect sidewalls carefully.',
    habit1987Trap:
      'Remember 1.0mm was legal in 1987—1.6mm is strictly checked by the examiner.',
  },
  {
    id: 'car-4',
    group: 'test-day-car',
    title: 'Zero Dashboard Warning Lights & Valid MOT / Insurance / Tax',
    detail:
      'Confirm no engine management, airbag, ABS, brake, or TPMS warning lights stay illuminated; ensure insurance explicitly covers a DVSA driving test.',
    habit1987Trap:
      'Modern TPMS or airbag lights cause instant test termination on arrival, even if the car drives fine.',
  },
];
