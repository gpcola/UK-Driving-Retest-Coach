import { ShowTellQuestion } from '../types/coach';

export const SHOW_TELL_QUESTIONS: ShowTellQuestion[] = [
  // 14 Official DVSA "Tell Me" Questions (before driving)
  {
    id: 'tm-1',
    number: 1,
    type: 'tell-me',
    question:
      'Tell me how you’d check that the brakes are working before starting a journey.',
    officialAnswer:
      'Brakes should not feel spongy or slack. Brakes should be tested as you set off. Vehicle should not pull to one side.',
    diagramFocus: 'brakes',
    contrast1987:
      'Modern cars use servo-assisted hydraulic disc brakes with ABS—never pump modern ABS pedals like 1980s non-ABS cars.',
  },
  {
    id: 'tm-2',
    number: 2,
    type: 'tell-me',
    question:
      'Tell me where you’d find the information for the recommended tyre pressures for this car and how tyre pressures should be checked.',
    officialAnswer:
      'Manufacturer’s guide (handbook or door-pillar/fuel-flap sticker). Use a reliable pressure gauge, check and adjust pressures when tyres are cold, don’t forget the spare tyre (or repair kit), and refit valve caps.',
    diagramFocus: 'tyres',
    contrast1987:
      'Many modern cars have TPMS (Tyre Pressure Monitoring Systems), but you must still manually check cold pressures with a gauge.',
  },
  {
    id: 'tm-3',
    number: 3,
    type: 'tell-me',
    question:
      'Tell me how you make sure your head restraint is correctly adjusted so it provides the best protection in the event of a crash.',
    officialAnswer:
      'The head restraint should be adjusted so the rigid part of the head restraint is at least as high as the eye or top of the ears, and as close to the back of the head as is comfortable. (Note: some restraints are not adjustable.)',
    diagramFocus: 'demister',
    contrast1987:
      'In 1987, rear head restraints were rare and front ones were often treated as neck rests; poor positioning causes severe whiplash.',
  },
  {
    id: 'tm-4',
    number: 4,
    type: 'tell-me',
    question:
      'Tell me how you’d check the tyres to ensure that they have sufficient tread depth and that their general condition is safe to use on the road.',
    officialAnswer:
      'No cuts and bulges, 1.6mm of tread depth across the central three-quarters of the breadth of the tyre, and around the entire outer circumference of the tyre.',
    diagramFocus: 'tyres',
    contrast1987:
      'In 1987, the UK legal minimum tread depth was still 1.0mm! The 1.6mm standard across the central 3/4 took effect in January 1992.',
  },
  {
    id: 'tm-5',
    number: 5,
    type: 'tell-me',
    question:
      'Tell me how you’d check that the headlights and tail lights are working. You don’t need to exit the vehicle.',
    officialAnswer:
      'Explain you’d operate the switch (turn on ignition if necessary), then walk round vehicle (or check reflections in garage door/window). As this is a "Tell Me" question, no physical exit is required.',
    diagramFocus: 'lights',
    contrast1987:
      'Modern cars often have automatic headlights and Daytime Running Lights (DRLs)—you must still know how to switch full dipped headlights and tail lights on manually.',
  },
  {
    id: 'tm-6',
    number: 6,
    type: 'tell-me',
    question:
      'Tell me how you’d know if there was a problem with your anti-lock braking system (ABS).',
    officialAnswer:
      'Warning light should illuminate if there is a fault with the anti-lock braking system (it stays lit on the dashboard after engine start).',
    diagramFocus: 'brakes',
    contrast1987:
      'ABS was rare luxury kit in 1987. Any illuminated amber/red ABS warning light today makes the car unroadworthy and fails the test before moving off.',
  },
  {
    id: 'tm-7',
    number: 7,
    type: 'tell-me',
    question:
      'Tell me how you’d check the direction indicators are working. You don’t need to exit the vehicle.',
    officialAnswer:
      'Explain you’d operate the switch (turn on ignition if necessary) or hazard warning lights, and then walk round vehicle to check all indicators are working.',
    diagramFocus: 'lights',
    contrast1987:
      'Remember that fast ticking on the dashboard warns of a blown bulb—check front, side repeaters, and rear indicators.',
  },
  {
    id: 'tm-8',
    number: 8,
    type: 'tell-me',
    question:
      'Tell me how you’d check the brake lights are working on this car.',
    officialAnswer:
      'Explain you’d operate the brake pedal, make use of reflections in windows or doors, or ask someone to help.',
    diagramFocus: 'brakes',
    contrast1987:
      'Modern cars include a high-level third brake light—all brake lights must illuminate reliably.',
  },
  {
    id: 'tm-9',
    number: 9,
    type: 'tell-me',
    question:
      'Tell me how you’d check the power-assisted steering is working before starting a journey.',
    officialAnswer:
      'If the steering becomes heavy, the system may not be working properly. Before starting a journey, two simple checks can be made: gentle pressure on the steering wheel, maintained while the engine is started, should result in a slight but noticeable movement as the system begins to operate. Alternatively, turning the steering wheel just after moving off will give an immediate indication that the power assistance is functioning.',
    diagramFocus: 'brakes',
    contrast1987:
      'Many 1980s hatchbacks had unassisted manual steering; modern electric power steering triggers a dashboard warning light if faulty.',
  },
  {
    id: 'tm-10',
    number: 10,
    type: 'tell-me',
    question:
      'Tell me how you’d switch on the rear fog light(s) and explain when you’d use it/them. You don’t need to exit the vehicle.',
    officialAnswer:
      'Operate switch (turn on dipped headlights and ignition if necessary). Check warning light is on. Explain use: when visibility is seriously reduced (generally less than 100 metres), and switch off when visibility improves to avoid dazzling following drivers.',
    diagramFocus: 'lights',
    contrast1987:
      'Forgetting to switch rear fog lights off in clear weather or rain is a frequent experienced-driver bad habit that dazzles others (Rule 226/236).',
  },
  {
    id: 'tm-11',
    number: 11,
    type: 'tell-me',
    question:
      'Tell me how you switch your headlight from dipped to main beam and explain how you’d know the main beam is on.',
    officialAnswer:
      'Operate switch (with ignition or engine on if necessary), check with main beam blue warning light on the instrument panel.',
    diagramFocus: 'lights',
    contrast1987:
      'Ensure you confirm the blue main-beam symbol illuminates on the dashboard—not green (dipped/sidelights).',
  },
  {
    id: 'tm-12',
    number: 12,
    type: 'tell-me',
    question:
      'Open the bonnet and tell me how you’d check that the engine has sufficient oil.',
    officialAnswer:
      'Identify dipstick/oil level indicator, describe check of oil level against the minimum and maximum markers (wipe clean, re-insert fully, withdraw and read on level ground with engine off).',
    diagramFocus: 'bonnet',
    contrast1987:
      'Show Me/Tell Me started in 2003—in 1987 examiners never asked candidates to open the bonnet! Some modern cars use an electronic dashboard gauge instead of a physical dipstick.',
  },
  {
    id: 'tm-13',
    number: 13,
    type: 'tell-me',
    question:
      'Open the bonnet and tell me how you’d check that the engine has sufficient engine coolant.',
    officialAnswer:
      'Identify high and low level markings on header tank where fitted or radiator filler cap, and describe how to top up to correct level ONLY when the engine is cold.',
    diagramFocus: 'bonnet',
    contrast1987:
      'Modern cars use pressurised translucent expansion tanks—never open the cap while hot, and mention checking against the MIN/MAX markings on the side.',
  },
  {
    id: 'tm-14',
    number: 14,
    type: 'tell-me',
    question:
      'Open the bonnet and tell me how you’d check that you have a safe level of hydraulic brake fluid.',
    officialAnswer:
      'Identify brake fluid reservoir, check level against high and low markings.',
    diagramFocus: 'bonnet',
    contrast1987:
      'Always identify the translucent reservoir marked with a brake warning symbol near the bulkhead; never confuse it with screenwash.',
  },

  // 7 Official DVSA "Show Me" Questions (while driving!)
  {
    id: 'sm-q1',
    number: 1,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you wash and clean the rear windscreen?',
    officialAnswer:
      'While keeping eyes on the road and steering safely in lane, operate the rear wiper/washer control on the right-hand stalk (twist/push away depending on vehicle). Wait for a straight, clear stretch before activating.',
    diagramFocus: 'wipers',
    contrast1987:
      'Introduced into the live drive in December 2017. Looking down at the stalk or drifting across the lane while pressing it is a Serious Steering Fault!',
  },
  {
    id: 'sm-q2',
    number: 2,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you wash and clean the front windscreen?',
    officialAnswer:
      'Maintaining full forward observation and steady steering control, pull/push the wiper stalk briefly to spray washer fluid and sweep the front windscreen.',
    diagramFocus: 'wipers',
    contrast1987:
      'Remember you can delay a second or two until you finish a junction or bend—"when it is safe to do so" is part of the examiner prompt.',
  },
  {
    id: 'sm-q3',
    number: 3,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you’d switch on your dipped headlights?',
    officialAnswer:
      'Keeping eyes focused on the road ahead and without drifting, turn the headlight rotary dial or stalk switch to the dipped headlight position (even if set to Auto, turn manually to dipped beam symbol).',
    diagramFocus: 'lights',
    contrast1987:
      'Do not rely on "Auto" mode if the examiner asks you to switch dipped headlights on manually; know the exact position by touch.',
  },
  {
    id: 'sm-q4',
    number: 4,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you’d set the rear demister?',
    officialAnswer:
      'Waiting for a clear, straight stretch of road and glancing only briefly (if at all) while keeping steering steady, press the rectangular rear-window demister button on the centre console, then switch it off once demonstrated.',
    diagramFocus: 'demister',
    contrast1987:
      'Rear demister buttons sit low on modern centre consoles—memorise by touch before moving off so you never look down long enough to drift.',
  },
  {
    id: 'sm-q5',
    number: 5,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you’d operate the horn?',
    officialAnswer:
      'Wait until it is safe and legal (avoiding stationary pedestrians/horses/residential night zones if inappropriate, though examiners pick a quiet stretch), press the horn pad briefly with thumb/palm while keeping full steering control.',
    diagramFocus: 'brakes',
    contrast1987:
      'Remember 1980s cars sometimes had the horn on the indicator stalk end—modern cars put it on the steering wheel airbag centre pad.',
  },
  {
    id: 'sm-q6',
    number: 6,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you’d demist the front windscreen?',
    officialAnswer:
      'Maintaining forward observation and safe steering, adjust the ventilation/climate controls to direct full airflow onto the curved front windscreen symbol (or press the dedicated Max Front Demist button).',
    diagramFocus: 'demister',
    contrast1987:
      'Modern digital climate panels have a dedicated windscreen-shaped button; practise locating it by feel before test day.',
  },
  {
    id: 'sm-q7',
    number: 7,
    type: 'show-me',
    question:
      'When it’s safe to do so, can you show me how you’d open and close the side window?',
    officialAnswer:
      'Keeping eyes ahead and one hand firmly controlling the steering wheel, press/lift the driver door electric window switch briefly to open and close the window cleanly.',
    diagramFocus: 'wipers',
    contrast1987:
      'In 1987, manual window winders required cranking while steering; today electric switches sit on the door armrest, still requiring one steady hand on the wheel.',
  },
];
