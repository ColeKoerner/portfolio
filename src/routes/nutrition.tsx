import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Apple, Beef, Droplets, Scale } from 'lucide-react'

export const Route = createFileRoute('/nutrition')({
  component: NutritionPage,
})

const meals: Record<string, { name: string; detail: string }[]> = {
  Monday: [
    { name: 'Breakfast', detail: '2 eggs · 200g egg whites · 2 slices whole-wheat toast · banana' },
    { name: 'Lunch', detail: '6 oz chicken breast · 1.5 cups cooked rice · broccoli · 1 tsp olive oil' },
    { name: 'Snack', detail: '1.5 cups nonfat Greek yogurt · berries · granola · honey' },
    { name: 'Dinner', detail: '6 oz lean sirloin · 300g baked potato · asparagus · 1 tbsp olive oil' },
  ],
  Tuesday: [
    { name: 'Breakfast', detail: '½ cup oats · whey · berries · 1 tbsp peanut butter' },
    { name: 'Lunch', detail: '6 oz ground turkey · rice · black beans · salsa · vegetables' },
    { name: 'Snack', detail: 'Cottage cheese · apple · 15 almonds' },
    { name: 'Dinner', detail: 'Chicken breast · roasted potatoes · green beans · olive oil' },
  ],
  Wednesday: [
    { name: 'Breakfast', detail: '2 eggs · 200g egg whites · breakfast potatoes · fruit' },
    { name: 'Lunch', detail: '6 oz salmon · 250g potatoes · green beans' },
    { name: 'Snack', detail: 'Whey · banana · 2 rice cakes' },
    { name: 'Dinner', detail: 'Chicken breast · 1.5 cups rice · roasted vegetables' },
  ],
  Thursday: [
    { name: 'Breakfast', detail: 'Greek yogurt · oats · berries · peanut butter' },
    { name: 'Lunch', detail: 'Lean ground beef · rice · lettuce · tomatoes · salsa' },
    { name: 'Snack', detail: 'Cottage cheese · pineapple · almonds' },
    { name: 'Dinner', detail: '7 oz chicken breast · sweet potato · broccoli' },
  ],
  Friday: [
    { name: 'Breakfast', detail: '2 eggs · 200g egg whites · 2 slices whole-wheat toast' },
    { name: 'Lunch', detail: 'Chicken breast · pasta · marinara · spinach' },
    { name: 'Snack', detail: 'Whey shake · banana · Greek yogurt' },
    { name: 'Dinner', detail: '6 oz lean steak · 1.5 cups rice · roasted carrots' },
  ],
  Saturday: [
    { name: 'Breakfast', detail: 'Protein pancakes · oats · egg whites · whey' },
    { name: 'Lunch', detail: 'Chicken fajitas · rice · peppers · onions · salsa' },
    { name: 'Snack', detail: 'Greek yogurt · berries · almonds' },
    { name: 'Dinner', detail: 'Lean turkey burger · bun · roasted potatoes · vegetables' },
  ],
  Sunday: [
    { name: 'Breakfast', detail: '2 eggs · 200g egg whites · oatmeal · berries' },
    { name: 'Lunch', detail: 'Grilled chicken · 1.5 cups rice · broccoli' },
    { name: 'Snack', detail: 'Cottage cheese · apple · peanut butter' },
    { name: 'Dinner', detail: 'Lean ground beef · baked potato · green beans' },
  ],
}

const portions = [
  ['Chicken', '6–7 oz cooked'], ['Lean steak', '6 oz cooked'], ['Ground turkey', '6 oz cooked'],
  ['Salmon', '6 oz cooked'], ['Ground beef', '6 oz cooked'], ['Rice', '1–1.5 cups cooked'],
  ['Potatoes', '200–300g'], ['Oats', '½ cup dry'], ['Greek yogurt', '1–1.5 cups'],
  ['Cottage cheese', '1 cup'], ['Egg whites', '200g'], ['Vegetables', '1–2 cups'],
]

function NutritionPage() {
  const days = Object.keys(meals)
  const [activeDay, setActiveDay] = useState('Monday')

  return (
    <main className="min-h-screen bg-[#f4f4f0] px-4 py-8 font-mono text-black sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 border-b-2 border-black pb-6">
          <p className="text-[10px] font-bold tracking-[0.35em] text-gray-500">DAILY PERFORMANCE FUEL</p>
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">NUTRITION</h1>
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest"><Apple size={18} /> MEAL PLAN</div>
          </div>
        </header>

        <section className="grid gap-px overflow-hidden border border-black bg-black md:grid-cols-4">
          {[
            ['2,400', 'CALORIES'],
            ['190g', 'PROTEIN'],
            ['250g', 'CARBS'],
            ['71g', 'FAT'],
          ].map(([value, label]) => (
            <div key={label} className="bg-white px-5 py-5">
              <p className="text-3xl font-black">{value}</p>
              <p className="mt-2 text-[10px] tracking-[0.3em] text-gray-500">DAILY {label}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[250px_1fr]">
          <div>
            <h2 className="mb-3 text-xs font-black tracking-[0.25em]">7-DAY ROTATION</h2>
            <div className="border-l border-t border-black">
              {days.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setActiveDay(day)}
                  className={`block w-full border-b border-r border-black px-4 py-3 text-left text-sm font-bold transition-colors ${day === activeDay ? 'bg-black text-white' : 'bg-white hover:bg-gray-100'}`}
                >
                  {day.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="border-2 border-black bg-white">
            <div className="border-b-2 border-black px-5 py-4">
              <p className="text-[10px] tracking-[0.25em] text-gray-500">MEAL PLAN</p>
              <h2 className="mt-1 text-2xl font-black">{activeDay.toUpperCase()}</h2>
            </div>
            {meals[activeDay].map((meal, index) => (
              <div key={meal.name} className="grid grid-cols-[42px_110px_1fr] border-b border-gray-200 last:border-b-0">
                <div className="flex items-center justify-center border-r border-gray-200 text-[10px] text-gray-400">{String(index + 1).padStart(2, '0')}</div>
                <div className="px-3 py-5 text-xs font-black uppercase">{meal.name}</div>
                <div className="border-l border-gray-200 px-4 py-5 text-sm leading-relaxed text-gray-700">{meal.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="border-2 border-black bg-white p-5">
            <div className="mb-4 flex items-center gap-2"><Scale size={18} /><h2 className="text-xs font-black tracking-[0.25em]">PORTION GUIDE</h2></div>
            <div className="grid grid-cols-2 gap-px overflow-hidden border border-gray-200 bg-gray-200">
              {portions.map(([food, portion]) => (
                <div key={food} className="bg-white px-3 py-3">
                  <p className="text-xs font-bold">{food}</p>
                  <p className="mt-1 text-[11px] text-gray-500">{portion}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border-2 border-black bg-black p-5 text-white">
            <div className="mb-5 flex items-center gap-2"><Droplets size={18} /><h2 className="text-xs font-black tracking-[0.25em]">RECOVERY</h2></div>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Sleep', '7–9 hours'], ['Water', '3–4 liters'], ['Steps', '8,000–10,000'],
                ['Creatine', '3–5g daily'], ['Protein', '190g daily'], ['Rest', '1 full day'],
              ].map(([label, value]) => (
                <div key={label} className="border-b border-white/20 pb-3">
                  <p className="text-[10px] tracking-widest text-white/50">{label.toUpperCase()}</p>
                  <p className="mt-1 text-sm font-bold">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-white/20 pt-5">
              <Beef size={18} className="mb-2" />
              <p className="text-xs leading-relaxed text-white/70">Track oils, sauces, dressings and calorie-dense additions. Prep on Sunday and Wednesday to keep execution simple.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default NutritionPage
