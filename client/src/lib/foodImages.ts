import type { MealType } from '../types'

const FALLBACK_BY_TYPE: Record<MealType, string> = {
  breakfast: '/images/pexels-omelette-toast.jpg',
  lunch: '/images/pexels-chicken-curry-rice.jpg',
  dinner: '/images/pexels-mutton-rezala.jpg',
  snacks: '/images/pexels-singara.jpg',
}

const FOOD_PHOTOS: [RegExp, string][] = [
  [/beef.*khichuri|khichuri.*beef/, 'pexels-beef-khichuri.jpg'],
  [/paratha/, 'pexels-paratha.jpg'],
  [/luchi|puri/, 'pexels-halwa-puri.jpg'],
  [/pancake|omelette|toast|egg/, 'pexels-omelette-toast.jpg'],
  [/naan/, 'pexels-naan-curry.jpg'],
  [/khichuri/, 'pexels-khichuri.jpg'],
  [/ilish|hilsa|fish/, 'pexels-hilsa-rice.jpg'],
  [/biryani|kacchi/, 'pexels-kacchi-biryani.jpg'],
  [/beef|bhuna|tehari|kala/, 'pexels-beef-bhuna.jpg'],
  [/mutton|rezala/, 'pexels-mutton-rezala.jpg'],
  [/chicken.*curry|curry.*chicken/, 'pexels-chicken-curry-rice.jpg'],
  [/chicken.*roast|roast.*chicken|polao/, 'pexels-chicken-roast-polao.jpg'],
  [/chicken/, 'pexels-grilled-chicken-sandwich.jpg'],
  [/prawn/, 'pexels-prawn-curry.jpg'],
  [/pizza/, 'pexels-pizza.jpg'],
  [/singara|pakora|chop/, 'pexels-vegetable-pakora.jpg'],
  [/fuchka|chotpoti/, 'pexels-fuchka.jpg'],
  [/jilapi|jalebi/, 'pexels-jilapi.jpg'],
  [/tea|juice|drink/, 'pexels-lemon-tea.jpg'],
  [/sandwich|roll/, 'pexels-chicken-roll.jpg'],
]

export function getFoodImage(name: string, imageUrl: string, mealType: MealType): string {
  if (imageUrl.trim()) return imageUrl
  const photo = FOOD_PHOTOS.find(([pattern]) => pattern.test(name.toLowerCase()))?.[1]
  return photo ? `/images/${photo}` : FALLBACK_BY_TYPE[mealType]
}
