/**
 * Exercise → muscle group mapping
 * primary: main muscles trained
 * secondary: supporting muscles
 * tips: 2-3 key coaching cues
 * url: ExRx.net or similar authoritative reference
 */
export { BUILT_IN_EXERCISES as EXERCISES }

export const BUILT_IN_EXERCISES = [
  // ── CHEST ──────────────────────────────────────────────────────────────────
  {
    name: 'Bench Press',
    primary: ['Chest'], secondary: ['Triceps', 'Shoulders'], category: 'strength',
    tips: 'Retract and depress shoulder blades. Bar touches lower chest. Drive feet into floor and keep a natural arch.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/BBBenchPress',
  },
  {
    name: 'Incline Bench Press',
    primary: ['Chest', 'Shoulders'], secondary: ['Triceps'], category: 'strength',
    tips: '30–45° incline. Grip slightly narrower than flat bench. Bar touches upper chest.',
    url: 'https://exrx.net/WeightExercises/PectoralClavicular/BBInclineBenchPress',
  },
  {
    name: 'Decline Bench Press',
    primary: ['Chest'], secondary: ['Triceps'], category: 'strength',
    tips: '15–30° decline. Bar to lower chest. Emphasises lower pec. Spot required.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/BBDeclineBenchPress',
  },
  {
    name: 'Dumbbell Bench Press',
    primary: ['Chest'], secondary: ['Triceps', 'Shoulders'], category: 'strength',
    tips: 'Greater stretch than barbell. Slight arc on press. Control the eccentric.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/DBBenchPress',
  },
  {
    name: 'Incline Dumbbell Press',
    primary: ['Chest', 'Shoulders'], secondary: ['Triceps'], category: 'strength',
    tips: '30–45°. Dumbbells travel in slight arc. Keep elbows at ~75° to body.',
    url: 'https://exrx.net/WeightExercises/PectoralClavicular/DBInclineBenchPress',
  },
  {
    name: 'Dumbbell Flye',
    primary: ['Chest'], secondary: ['Shoulders'], category: 'strength',
    tips: 'Slight elbow bend throughout. Focus on stretch at the bottom. This is an isolation movement — don\'t go too heavy.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/DBFlye',
  },
  {
    name: 'Cable Crossover',
    primary: ['Chest'], secondary: ['Shoulders'], category: 'strength',
    tips: 'Lean slightly forward. Arms sweep in an arc — keep elbows soft. Squeeze hard at the crossing point.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/CBCrossover',
  },
  {
    name: 'Push-Up',
    primary: ['Chest'], secondary: ['Triceps', 'Shoulders', 'Core'], category: 'strength',
    tips: 'Hands slightly wider than shoulders. Rigid plank. Chest touches floor. Elbows ~45°.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/BBBenchPress',
  },
  {
    name: 'Chest Dip',
    primary: ['Chest'], secondary: ['Triceps', 'Shoulders'], category: 'strength',
    tips: 'Lean forward to bias chest over triceps. Lower until upper arm is parallel. Full lockout at top.',
    url: 'https://exrx.net/WeightExercises/Triceps/WAPushup',
  },
  {
    name: 'Machine Chest Press',
    primary: ['Chest'], secondary: ['Triceps', 'Shoulders'], category: 'strength',
    tips: 'Adjust seat so handles are at lower-chest height. Full range of motion. Controlled return.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/LVChestPress',
  },
  {
    name: 'Pec Deck',
    primary: ['Chest'], secondary: [], category: 'strength',
    tips: 'Elbows at shoulder height, forearms vertical. Squeeze together at full contraction. Slow eccentric.',
    url: 'https://exrx.net/WeightExercises/PectoralSternal/LVPecFly',
  },

  // ── BACK ───────────────────────────────────────────────────────────────────
  {
    name: 'Deadlift',
    primary: ['Back', 'Hamstrings', 'Glutes'], secondary: ['Forearms', 'Core'], category: 'strength',
    tips: 'Bar over mid-foot, neutral spine, lat engagement before the pull. Push the floor away — don\'t yank.',
    url: 'https://exrx.net/WeightExercises/GluteusMaximus/BBDeadlift',
  },
  {
    name: 'Barbell Row',
    primary: ['Back'], secondary: ['Biceps', 'Forearms'], category: 'strength',
    tips: 'Hinge to ~45°. Pull to lower chest/upper abdomen, lead with elbows. Keep lower back neutral.',
    url: 'https://exrx.net/WeightExercises/BackGeneral/BBBentOverRow',
  },
  {
    name: 'Dumbbell Row',
    primary: ['Back'], secondary: ['Biceps', 'Forearms'], category: 'strength',
    tips: 'Brace on bench. Pull elbow straight back, not flared. Pause at top, lower slowly.',
    url: 'https://exrx.net/WeightExercises/LatissimusDorsi/DBBentOverRow',
  },
  {
    name: 'Pull-Up',
    primary: ['Back'], secondary: ['Biceps', 'Forearms'], category: 'strength',
    tips: 'Dead hang start, depress scapulae first. Pull chest to bar. Full extension at bottom.',
    url: 'https://exrx.net/WeightExercises/LatissimusDorsi/WAClosePullup',
  },
  {
    name: 'Chin-Up',
    primary: ['Back', 'Biceps'], secondary: ['Forearms'], category: 'strength',
    tips: 'Supinated grip (palms facing you). Greater bicep involvement than pull-up. Full hang at bottom.',
    url: 'https://exrx.net/WeightExercises/LatissimusDorsi/WAChinup',
  },
  {
    name: 'Lat Pulldown',
    primary: ['Back'], secondary: ['Biceps'], category: 'strength',
    tips: 'Lean back slightly, pull bar to upper chest. Initiate with scapular depression. Avoid momentum.',
    url: 'https://exrx.net/WeightExercises/LatissimusDorsi/CBFrontPulldown',
  },
  {
    name: 'Seated Cable Row',
    primary: ['Back'], secondary: ['Biceps', 'Forearms'], category: 'strength',
    tips: 'Upright torso. Pull handle to lower sternum, drive elbows back. Don\'t lean back to cheat reps.',
    url: 'https://exrx.net/WeightExercises/BackGeneral/CBSeatedRow',
  },
  {
    name: 'T-Bar Row',
    primary: ['Back'], secondary: ['Biceps', 'Forearms'], category: 'strength',
    tips: 'Neutral spine, chest on pad if using machine. Pull to lower chest. Squeeze scapulae at top.',
    url: 'https://exrx.net/WeightExercises/BackGeneral/BBTBarRow',
  },
  {
    name: 'Straight-Arm Pulldown',
    primary: ['Back'], secondary: ['Core'], category: 'strength',
    tips: 'Arms straight throughout. Pull bar to hips in a large arc. Great lat isolation finisher.',
    url: 'https://exrx.net/WeightExercises/LatissimusDorsi/CBStraightArmPulldown',
  },
  {
    name: 'Rack Pull',
    primary: ['Back', 'Hamstrings'], secondary: ['Forearms', 'Core'], category: 'strength',
    tips: 'Bar set at knee height. Upper back focused deadlift variation. Brace hard before the pull.',
    url: 'https://exrx.net/WeightExercises/GluteusMaximus/BBDeadlift',
  },
  {
    name: 'Good Morning',
    primary: ['Hamstrings', 'Back'], secondary: ['Glutes', 'Core'], category: 'strength',
    tips: 'Bar on upper traps. Hinge at hips with soft knees. Stop when hamstrings are fully loaded.',
    url: 'https://exrx.net/WeightExercises/Hamstrings/BBGoodMorning',
  },

  // ── SHOULDERS ──────────────────────────────────────────────────────────────
  {
    name: 'Overhead Press',
    primary: ['Shoulders'], secondary: ['Triceps', 'Core'], category: 'strength',
    tips: 'Grip just outside shoulders, elbows slightly forward. Press bar in a straight line. Squeeze glutes.',
    url: 'https://exrx.net/WeightExercises/DeltoidAnterior/BBMilitaryPress',
  },
  {
    name: 'Dumbbell Shoulder Press',
    primary: ['Shoulders'], secondary: ['Triceps'], category: 'strength',
    tips: 'Neutral or pronated grip. Press to lockout, bring dumbbells together at top. Control descent.',
    url: 'https://exrx.net/WeightExercises/DeltoidAnterior/DBMilitaryPress',
  },
  {
    name: 'Lateral Raise',
    primary: ['Shoulders'], secondary: [], category: 'strength',
    tips: 'Slight elbow bend. Raise to shoulder height, no higher. Lead with elbows, not hands.',
    url: 'https://exrx.net/WeightExercises/DeltoidLateral/DBLateralRaise',
  },
  {
    name: 'Cable Lateral Raise',
    primary: ['Shoulders'], secondary: [], category: 'strength',
    tips: 'Cable keeps constant tension vs dumbbells. Cross-body to opposite side for full ROM.',
    url: 'https://exrx.net/WeightExercises/DeltoidLateral/CBLateralRaise',
  },
  {
    name: 'Face Pull',
    primary: ['Shoulders', 'Back'], secondary: [], category: 'strength',
    tips: 'Rope at face height. Pull to ears with elbows flared high. Externally rotate — thumbs pointing back.',
    url: 'https://exrx.net/WeightExercises/DeltoidPosterior/CBFacePull',
  },
  {
    name: 'Rear Delt Flye',
    primary: ['Shoulders'], secondary: ['Back'], category: 'strength',
    tips: 'Hinge forward. Slight elbow bend. Lead with elbows, keep back flat. Squeeze shoulder blades.',
    url: 'https://exrx.net/WeightExercises/DeltoidPosterior/DBBentLateralRaise',
  },
  {
    name: 'Arnold Press',
    primary: ['Shoulders'], secondary: ['Triceps'], category: 'strength',
    tips: 'Start with palms facing you, rotate to face forward as you press. Full shoulder rotation.',
    url: 'https://exrx.net/WeightExercises/DeltoidAnterior/DBArnoldPress',
  },
  {
    name: 'Upright Row',
    primary: ['Shoulders', 'Biceps'], secondary: ['Back'], category: 'strength',
    tips: 'Wide grip (shoulder width) reduces impingement risk. Pull to chin, elbows lead.',
    url: 'https://exrx.net/WeightExercises/DeltoidLateral/BBUprightRow',
  },

  // ── ARMS ───────────────────────────────────────────────────────────────────
  {
    name: 'Bicep Curl',
    primary: ['Biceps'], secondary: ['Forearms'], category: 'strength',
    tips: 'Elbows pinned to sides. Full extension at bottom, squeeze at top. Avoid swinging.',
    url: 'https://exrx.net/WeightExercises/Biceps/BBCurl',
  },
  {
    name: 'Dumbbell Bicep Curl',
    primary: ['Biceps'], secondary: ['Forearms'], category: 'strength',
    tips: 'Supinate (rotate) wrist as you curl for full bicep contraction. Alternate or simultaneous.',
    url: 'https://exrx.net/WeightExercises/Biceps/DBCurl',
  },
  {
    name: 'Hammer Curl',
    primary: ['Biceps', 'Forearms'], secondary: [], category: 'strength',
    tips: 'Neutral grip (thumbs up). Works brachialis and brachioradialis more than standard curl.',
    url: 'https://exrx.net/WeightExercises/Biceps/DBHammerCurl',
  },
  {
    name: 'Preacher Curl',
    primary: ['Biceps'], secondary: [], category: 'strength',
    tips: 'Arm against pad removes momentum. Full extension critical — partial reps miss the stretch stimulus.',
    url: 'https://exrx.net/WeightExercises/Biceps/BBPreacherCurl',
  },
  {
    name: 'Cable Curl',
    primary: ['Biceps'], secondary: ['Forearms'], category: 'strength',
    tips: 'Constant tension throughout the rep. Great finisher. Keep elbows stationary.',
    url: 'https://exrx.net/WeightExercises/Biceps/CBCurl',
  },
  {
    name: 'Incline Dumbbell Curl',
    primary: ['Biceps'], secondary: [], category: 'strength',
    tips: 'Bench at 45–60°. Arms hang behind body at bottom for maximum stretch on the long head.',
    url: 'https://exrx.net/WeightExercises/Biceps/DBInclineCurl',
  },
  {
    name: 'Tricep Extension',
    primary: ['Triceps'], secondary: [], category: 'strength',
    tips: 'Overhead: arms by ears, hinge only at elbow. Pushdown: elbows locked at sides, full lockout.',
    url: 'https://exrx.net/WeightExercises/Triceps/CBPushdown',
  },
  {
    name: 'Skull Crusher',
    primary: ['Triceps'], secondary: [], category: 'strength',
    tips: 'Bar to forehead or just behind. Upper arms vertical throughout. Control the eccentric.',
    url: 'https://exrx.net/WeightExercises/Triceps/BBLyingTriExtension',
  },
  {
    name: 'Tricep Dip',
    primary: ['Triceps'], secondary: ['Chest', 'Shoulders'], category: 'strength',
    tips: 'Upright torso = tricep focus. Full lockout at top. Don\'t let elbows flare excessively.',
    url: 'https://exrx.net/WeightExercises/Triceps/WAPushup',
  },
  {
    name: 'Close-Grip Bench Press',
    primary: ['Triceps'], secondary: ['Chest'], category: 'strength',
    tips: 'Grip shoulder-width. Elbows stay close to body. Full range of motion.',
    url: 'https://exrx.net/WeightExercises/Triceps/BBCloseGripBenchPress',
  },
  {
    name: 'Overhead Tricep Extension',
    primary: ['Triceps'], secondary: [], category: 'strength',
    tips: 'Arms by ears. Full stretch at bottom hits the long head. Elbows forward, not flared.',
    url: 'https://exrx.net/WeightExercises/Triceps/DBOneArmOverheadExtension',
  },
  {
    name: 'Wrist Curl',
    primary: ['Forearms'], secondary: [], category: 'strength',
    tips: 'Forearms on bench, wrists just over edge. Full ROM. Slow and controlled.',
    url: 'https://exrx.net/WeightExercises/WristFlexors/BBWristCurl',
  },

  // ── LEGS ───────────────────────────────────────────────────────────────────
  {
    name: 'Squat',
    primary: ['Quads', 'Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Bar on traps, chest up, knees track toes. Hip crease below parallel for full squat.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/BBSquat',
  },
  {
    name: 'Front Squat',
    primary: ['Quads'], secondary: ['Core', 'Glutes'], category: 'strength',
    tips: 'Elbows high throughout. More upright torso than back squat. Demands ankle mobility.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/BBFrontSquat',
  },
  {
    name: 'Romanian Deadlift',
    primary: ['Hamstrings', 'Glutes'], secondary: ['Back', 'Forearms'], category: 'strength',
    tips: 'Soft knee bend. Push hips back, bar stays close to legs. Feel hamstring stretch — don\'t round lower back.',
    url: 'https://exrx.net/WeightExercises/Hamstrings/BBRomanianDeadlift',
  },
  {
    name: 'Leg Press',
    primary: ['Quads', 'Glutes'], secondary: ['Hamstrings'], category: 'strength',
    tips: 'Feet shoulder-width, mid-platform. Don\'t lock knees at top. Lower until 90° or hips start to roll.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/LVLegPress',
  },
  {
    name: 'Leg Curl',
    primary: ['Hamstrings'], secondary: ['Glutes'], category: 'strength',
    tips: 'Hips flat on bench. Curl fully, pause at top. Slow eccentric. Avoid jerking hip up.',
    url: 'https://exrx.net/WeightExercises/Hamstrings/LVSeatedLegCurl',
  },
  {
    name: 'Leg Extension',
    primary: ['Quads'], secondary: [], category: 'strength',
    tips: 'Full extension with brief squeeze at top. Control the return. Avoid if you have patellar issues.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/LVLegExtension',
  },
  {
    name: 'Bulgarian Split Squat',
    primary: ['Quads', 'Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Rear foot elevated. Front foot far enough forward so shin stays vertical. Deep stretch at bottom.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/DBSplitSquat',
  },
  {
    name: 'Lunge',
    primary: ['Quads', 'Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Step far enough that front shin is vertical. Don\'t let knee cave in. Back knee lightly touches floor.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/BBLunge',
  },
  {
    name: 'Hip Thrust',
    primary: ['Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Shoulders on bench edge, bar over hip crease. Drive through heels, squeeze glutes hard at top. Chin tucked.',
    url: 'https://exrx.net/WeightExercises/GluteusMaximus/BBHipThrust',
  },
  {
    name: 'Glute Bridge',
    primary: ['Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Both feet flat, drive hips to ceiling. Can be done with barbell or bodyweight.',
    url: 'https://exrx.net/WeightExercises/GluteusMaximus/BBGluteBridge',
  },
  {
    name: 'Calf Raise',
    primary: ['Calves'], secondary: [], category: 'strength',
    tips: 'Full range — heel below platform. Pause 1 second at top. Slow eccentric for hypertrophy.',
    url: 'https://exrx.net/WeightExercises/Gastrocnemius/LVSeatedCalfRaise',
  },
  {
    name: 'Seated Calf Raise',
    primary: ['Calves'], secondary: [], category: 'strength',
    tips: 'Targets soleus more than standing raises. Full range, slow tempo.',
    url: 'https://exrx.net/WeightExercises/Soleus/LVSeatedCalfRaise',
  },
  {
    name: 'Nordic Curl',
    primary: ['Hamstrings'], secondary: [], category: 'strength',
    tips: 'Heels anchored. Lower body slowly using hamstrings only. One of the best hamstring injury prevention exercises.',
    url: 'https://exrx.net/WeightExercises/Hamstrings/NordicHamstringCurl',
  },
  {
    name: 'Hack Squat',
    primary: ['Quads'], secondary: ['Glutes'], category: 'strength',
    tips: 'Feet low on platform for quad emphasis. Full depth. Machine keeps spine safe.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/LVHackSquat',
  },
  {
    name: 'Step-Up',
    primary: ['Quads', 'Glutes'], secondary: ['Hamstrings', 'Core'], category: 'strength',
    tips: 'Drive through front heel, don\'t push off back foot. Control the descent.',
    url: 'https://exrx.net/WeightExercises/Quadriceps/DBStepUp',
  },

  // ── CORE ───────────────────────────────────────────────────────────────────
  {
    name: 'Plank',
    primary: ['Core'], secondary: ['Shoulders'], category: 'strength',
    tips: 'Forearms parallel. Rigid line from head to heels. Don\'t let hips sag or pike.',
    url: 'https://exrx.net/WeightExercises/RectusAbdominis/PlankTimed',
  },
  {
    name: 'Cable Crunch',
    primary: ['Core'], secondary: [], category: 'strength',
    tips: 'Kneel, hands at forehead. Crunch downward by flexing spine, not pulling with arms.',
    url: 'https://exrx.net/WeightExercises/RectusAbdominis/CBKneelingCrunch',
  },
  {
    name: 'Hanging Leg Raise',
    primary: ['Core'], secondary: [], category: 'strength',
    tips: 'Full dead hang. Curl pelvis to raise legs — don\'t just swing hip flexors.',
    url: 'https://exrx.net/WeightExercises/HipFlexors/WAHangingLegRaise',
  },
  {
    name: 'Ab Rollout',
    primary: ['Core'], secondary: ['Shoulders', 'Back'], category: 'strength',
    tips: 'Start kneeling. Roll forward until hips nearly touch floor, keeping lower back neutral. Brace hard.',
    url: 'https://exrx.net/WeightExercises/RectusAbdominis/WWAbWheelRollout',
  },
  {
    name: 'Russian Twist',
    primary: ['Core'], secondary: [], category: 'strength',
    tips: 'Feet off floor, torso at 45°. Rotate fully each side. Can add weight plate.',
    url: 'https://exrx.net/WeightExercises/Obliques/RussianTwist',
  },
  {
    name: 'Pallof Press',
    primary: ['Core'], secondary: ['Shoulders'], category: 'strength',
    tips: 'Anti-rotation movement. Stand perpendicular to cable. Press and hold, resist rotation.',
    url: 'https://exrx.net/WeightExercises/RectusAbdominis/CBPallofPress',
  },
  {
    name: 'Dead Bug',
    primary: ['Core'], secondary: [], category: 'strength',
    tips: 'Lower back pressed into floor throughout. Opposite arm/leg extend slowly. Breathe out on extension.',
    url: 'https://exrx.net/WeightExercises/RectusAbdominis/DeadBug',
  },
  {
    name: 'Farmer\'s Carry',
    primary: ['Forearms', 'Core'], secondary: ['Shoulders', 'Quads'], category: 'strength',
    tips: 'Heavy dumbbells or trap bar. Stand tall, walk briskly. Great total-body finisher.',
    url: 'https://exrx.net/WeightExercises/TrapeziusMiddle/DBFarmersCarry',
  },
]

export const CARDIO_TYPES = [
  'Running', 'Cycling', 'Walking', 'Rowing', 'Swimming',
  'Elliptical', 'Stair Climber', 'HIIT', 'Spin', 'Other',
]

export const CARDIO_MUSCLE_MAP = {
  Running:        { muscles: ['Quads', 'Hamstrings', 'Calves'], recoveryDays: 1 },
  Cycling:        { muscles: ['Quads', 'Hamstrings', 'Calves'], recoveryDays: 1 },
  Walking:        { muscles: ['Quads', 'Hamstrings', 'Calves'], recoveryDays: 1 },
  Rowing:         { muscles: ['Back', 'Biceps', 'Core', 'Quads'], recoveryDays: 2 },
  Swimming:       { muscles: ['Shoulders', 'Back', 'Core'], recoveryDays: 2 },
  Elliptical:     { muscles: ['Quads', 'Hamstrings', 'Calves'], recoveryDays: 1 },
  'Stair Climber': { muscles: ['Quads', 'Glutes', 'Calves'], recoveryDays: 1 },
  HIIT:           { muscles: ['Quads', 'Hamstrings', 'Calves', 'Chest', 'Core'], recoveryDays: 2 },
  Spin:           { muscles: ['Quads', 'Hamstrings', 'Calves'], recoveryDays: 1 },
  Other:          { muscles: [], recoveryDays: 1 },
}

export const MUSCLE_REGIONS = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Forearms', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core',
]

export function computeMuscleRecovery(lifts, today, cardioSessions = [], allExercises = []) {
  const lastTrained = {}
  const exDb = allExercises.length > 0 ? allExercises : BUILT_IN_EXERCISES

  lifts.forEach(lift => {
    const exercises = lift.exercises
      ? lift.exercises
      : lift.exercise ? [{ name: lift.exercise, sets: lift.sets }] : []
    exercises.forEach(exEntry => {
      const ex = exDb.find(e => e.name === exEntry.name)
      if (!ex || !lift.date) return
      const muscles = [...(ex.primary || []), ...(ex.secondary || [])]
      muscles.forEach(m => {
        if (!lastTrained[m] || lift.date > lastTrained[m]) lastTrained[m] = lift.date
      })
    })
  })

  cardioSessions.forEach(session => {
    const mapping = CARDIO_MUSCLE_MAP[session.type]
    if (!mapping || !session.date) return
    mapping.muscles.forEach(m => {
      if (!lastTrained[m] || session.date > lastTrained[m]) lastTrained[m] = session.date
    })
  })

  const todayMs = new Date(today).getTime()
  const result = {}
  MUSCLE_REGIONS.forEach(muscle => {
    if (!lastTrained[muscle]) result[muscle] = null
    else result[muscle] = Math.round((todayMs - new Date(lastTrained[muscle]).getTime()) / (1000 * 60 * 60 * 24))
  })
  return result
}

export function muscleStatus(daysAgo) {
  if (daysAgo === null) return 'never'
  if (daysAgo === 0) return 'fatigued'
  if (daysAgo === 1) return 'recovering1'
  if (daysAgo === 2) return 'recovering2'
  if (daysAgo >= 3 && daysAgo <= 5) return 'recovered'
  return 'undertrained'
}

export const MUSCLE_STATUS_STYLES = {
  fatigued:    { bg: 'bg-danger/30',        text: 'text-danger',       label: 'Fatigued' },
  recovering1: { bg: 'bg-warn/25',          text: 'text-warn',         label: '1d ago' },
  recovering2: { bg: 'bg-yellow-500/20',    text: 'text-yellow-400',   label: '2d ago' },
  recovered:   { bg: 'bg-success/20',       text: 'text-success',      label: 'Ready' },
  undertrained:{ bg: 'bg-surfaceAlt',       text: 'text-muted',        label: 'Undertrained' },
  never:       { bg: 'bg-surfaceAlt',       text: 'text-muted',        label: 'No data' },
}
