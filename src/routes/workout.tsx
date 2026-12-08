import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CalendarDays, Dumbbell, Flame, Footprints, Timer } from 'lucide-react'

export const Route = createFileRoute('/workout')({
  component: WorkoutPage,
})

const schedule = [
  { day: 'Monday', name: 'Push A', focus: 'Chest emphasis', cardio: '10 min incline walk', exercises: [
    ['Barbell bench press', '3', '6–8'], ['Incline dumbbell press', '3', '8–10'],
    ['Seated machine shoulder press', '2', '10–12'], ['Cable lateral raises', '3', '12–15'],
    ['Rope triceps pushdown', '3', '10–15'],
  ] },
  { day: 'Tuesday', name: 'Pull A', focus: 'Back emphasis', cardio: '12 min incline walk', exercises: [
    ['Lat pulldown', '3', '8–10'], ['Chest-supported row', '3', '8–10'],
    ['Seated cable row', '2', '10–12'], ['Reverse pec deck', '3', '12–15'],
    ['Dumbbell hammer curls', '3', '10–12'],
  ] },
  { day: 'Wednesday', name: 'Legs A', focus: 'Quads', cardio: '10 min easy cycling', exercises: [
    ['Hack squat', '3', '8–10'], ['Leg press', '3', '10–12'],
    ['Romanian deadlift', '3', '8–10'], ['Leg extensions', '2', '12–15'],
    ['Seated calf raises', '3', '12–15'],
  ] },
  { day: 'Thursday', name: 'Push B', focus: 'Shoulders / chest', cardio: '12 min incline walk', exercises: [
    ['Incline machine chest press', '3', '8–10'], ['Flat dumbbell press', '3', '10–12'],
    ['Cable chest fly', '2', '12–15'], ['Dumbbell lateral raises', '3', '12–15'],
    ['Overhead cable triceps extension', '3', '10–12'],
  ] },
  { day: 'Friday', name: 'Pull B', focus: 'Back / arms', cardio: '12 min incline walk', exercises: [
    ['Assisted pull-ups', '3', '8–10'], ['Single-arm cable row', '3', '10–12'],
    ['Machine high row', '2', '10–12'], ['Face pulls', '2', '12–15'],
    ['EZ-bar preacher curls', '3', '10–12'], ['Cable curls', '2', '12–15'],
  ] },
  { day: 'Saturday', name: 'Legs B', focus: 'Hamstrings / glutes', cardio: '15 min cycling or walking', exercises: [
    ['Romanian deadlift', '3', '8–10'], ['Seated leg curls', '3', '10–12'],
    ['Bulgarian split squats', '2', '10 each'], ['Hip thrusts', '3', '10–12'],
    ['Leg extensions', '2', '12–15'], ['Standing calf raises', '2', '12–15'],
  ] },
]

const phases = [
  ['Weeks 1–3', 'Establish baseline', 'Control the load, work toward the lower rep range, and finish with 2–3 reps in reserve.'],
  ['Weeks 4–6', 'Build strength', 'Increase reps before weight. Add 1–2 minutes of cardio when appropriate.'],
  ['Weeks 7–9', 'Maintain muscle', 'Keep overload progressing where possible and prioritize the main lifts.'],
  ['Weeks 10–12', 'Finish strong', 'Maintain working weights, calories and cardio. Finish with a lighter week if needed.'],
]

function WorkoutPage() {
  const [activeDay, setActiveDay] = useState(0)
  const workout = schedule[activeDay]

  return (
    <main className="min-h-screen bg-[#f4f4f0] px-4 py-8 font-mono text-black sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 border-b-2 border-black pb-6">
          <p className="text-[10px] font-bold tracking-[0.35em] text-gray-500">90-DAY PERFORMANCE PLAN</p>
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">WORKOUT</h1>
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest">
              <Dumbbell size={18} /> 6 DAYS / WEEK
            </div>
          </div>
        </header>

        <section className="grid gap-px overflow-hidden border border-black bg-black md:grid-cols-4">
          {[
            ['220', 'START', 'LBS'],
            ['205–207', 'GOAL', 'LBS'],
            ['60', 'SESSION', 'MIN'],
            ['12', 'PROGRAM', 'WEEKS'],
          ].map(([value, label, unit]) => (
            <div key={label} className="bg-white px-5 py-5">
              <p className="text-3xl font-black">{value}<span className="ml-1 text-xs">{unit}</span></p>
              <p className="mt-2 text-[10px] tracking-[0.3em] text-gray-500">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-black tracking-[0.25em]">WEEKLY SPLIT</h2>
            <span className="text-[10px] text-gray-500">SELECT A DAY</span>
          </div>
          <div className="grid grid-cols-2 border-l border-t border-black sm:grid-cols-3 lg:grid-cols-6">
            {schedule.map((item, index) => (
              <button
                key={item.day}
                type="button"
                onClick={() => setActiveDay(index)}
                className={`border-b border-r border-black px-3 py-4 text-left transition-colors ${index === activeDay ? 'bg-black text-white' : 'bg-white hover:bg-gray-100'}`}
              >
                <span className="block text-[10px] tracking-widest text-current opacity-60">{item.day}</span>
                <span className="mt-1 block text-sm font-black">{item.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 border-2 border-black bg-white">
            <div className="flex flex-col justify-between gap-3 border-b-2 border-black px-5 py-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] font-bold tracking-[0.25em] text-gray-500">{workout.day.toUpperCase()}</p>
                <h3 className="mt-1 text-2xl font-black">{workout.name}</h3>
              </div>
              <div className="flex items-center gap-2 border border-gray-300 px-3 py-2 text-xs">
                <Footprints size={16} /> {workout.cardio}
              </div>
            </div>
            <div>
              {workout.exercises.map(([name, sets, reps], index) => (
                <div key={`${name}-${index}`} className="grid grid-cols-[42px_1fr_auto] border-b border-gray-200 last:border-b-0">
                  <div className="flex items-center justify-center border-r border-gray-200 text-[10px] font-bold text-gray-400">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="px-4 py-4 text-sm font-bold">{name}</div>
                  <div className="flex min-w-24 items-center justify-end border-l border-gray-200 px-4 text-xs">
                    {sets} × {reps}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="border-2 border-black bg-white p-5">
            <div className="mb-4 flex items-center gap-2"><Timer size={18} /><h2 className="text-xs font-black tracking-[0.25em]">TRAINING RULES</h2></div>
            <ul className="space-y-3 text-sm text-gray-700">
              {['5-minute warm-up before lifting', '40–45 minutes of resistance training', '10–15 minutes of cardio', 'Compound lifts: 2–3 minutes rest', 'Isolation lifts: 45–90 seconds rest', 'Finish most sets with 1–3 reps in reserve'].map(rule => (
                <li key={rule} className="border-b border-gray-100 pb-2">— {rule}</li>
              ))}
            </ul>
          </div>
          <div className="border-2 border-black bg-black p-5 text-white">
            <div className="mb-4 flex items-center gap-2"><CalendarDays size={18} /><h2 className="text-xs font-black tracking-[0.25em]">PROGRESSION</h2></div>
            <div className="space-y-4">
              {phases.map(([weeks, title, detail]) => (
                <div key={weeks} className="grid grid-cols-[75px_1fr] gap-3 border-b border-white/20 pb-4 last:border-0">
                  <span className="text-[10px] text-white/60">{weeks}</span>
                  <div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs leading-relaxed text-white/70">{detail}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default WorkoutPage
