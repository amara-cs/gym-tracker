import { beforeAll, describe, expect, it } from 'vitest'
import { allFoods, FOODS, getFood, loadLibrary, namesOf, searchFoods } from './foods'
import { parseMeal } from './meals'

beforeAll(() => loadLibrary())

const read = (s: string, lang: 'en' | 'fr') => {
  const { items, unknown } = parseMeal(s, lang)
  return [...items.map((i) => `${getFood(i.food)![lang]} ${i.g}`), ...unknown.map((u) => `? ${u}`)].join(' + ')
}

describe('food library', () => {
  it('is complete and sane', () => {
    const all = allFoods()
    expect(all.length).toBeGreaterThan(3800)
    expect(new Set(all.map((f) => f.k)).size).toBe(all.length)
    const own = new Set(FOODS.map((f) => f.k))
    for (const f of all) {
      expect(f.en && f.fr && f.p > 0 && f.n.length === 9 && f.n.every((v) => Number.isFinite(v) && v >= 0), f.k).toBe(true)
      // Protein, carbs, fiber and fat can't weigh much more than the food itself (tables round and measure them separately)
      expect(f.n[0] + f.n[1] + f.n[2] + f.n[3], f.k).toBeLessThan(126)
      if (f.l) expect(own.has(f.l), f.k).toBe(true)
    }
  })

  it('shows no two foods with the same French name', () => {
    const names = allFoods().map((f) => f.fr.toLowerCase())
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })

  it('understands every everyday word listed for a food', () => {
    const wrong: string[] = []
    for (const f of allFoods()) for (const lang of ['en', 'fr'] as const) for (const n of namesOf(f, lang).slice(1)) {
      const got = parseMeal(n, lang)
      if (got.unknown.length || !got.items.length) wrong.push(`${lang}: ${n} (${f[lang]})`)
    }
    expect(wrong).toEqual([])
  })
})

describe('meals that need the big list', () => {
  it.each([
    ['entrecôte, pommes dauphine et ratatouille', 'Entrecôte de bœuf 180 + Pommes dauphine 100 + Ratatouille 200'],
    ['pavé de cabillaud et brocolis', 'Cabillaud 130 + Brocoli 150'],
    ['magret de canard et gratin dauphinois', 'Magret de canard 150 + Gratin dauphinois 200'],
    ['steak haché 15% et frites', 'Steak haché 15 % 100 + Frites 130'],
    ['sandwich jambon beurre et un kinder bueno', 'Sandwich jambon-beurre 200 + Barre chocolat-noisette (type Kinder Bueno) 43'],
    ['une part de pizza et une bière sans alcool', 'Pizza 100 + Bière sans alcool 250'],
    ['ramen puis 2 mochis', 'Soupe de nouilles asiatique (ramen, udon) 400 + Mochi'],
    ['tacos', 'Kebab 300'],
    ['steak de cheval et un thé glacé', 'Cheval, faux-filet grillé 125 + Thé glacé 330'],
    ['pâté de foie', 'Pâté de foie 45'],
    ['3 tomates cerises, 12 olives, 5 fraises', 'Tomates cerises 45 + Olives 48 + Fraises 90'],
    ['une barquette de framboises', 'Framboises 125'],
    ['velouté de carottes', 'Soupe à la carotte 300'],
    ['poulet avec riz et haricots verts', 'Blanc de poulet 130 + Riz blanc 150 + Haricots verts 150'],
  ])('fr: %s', (text, want) => { expect(read(text, 'fr')).toContain(want) })

  it.each([
    ['pad thai and mango sorbet', 'Pad thai with chicken 300 + Sorbet 100'],
    ['mac and cheese', 'Mac and cheese 250'],
    ['filet mignon and mashed potatoes and gravy', 'Beef tenderloin 150 + Mashed potatoes 200 + Gravy 60'],
    ['2 slices of rye bread with cottage cheese', 'Rye bread 60 + Cottage cheese 150'],
    ['protein bar and a diet coke', 'Protein bar 50 + Diet cola (no sugar) 330'],
    ['fat free yogurt and granola', 'Plain yogurt 0% 125 + Granola 50'],
    ['beef tacos', 'Mexican taco with beef 105'],
    ['1 cup of blueberries', 'Blueberries 100'],
    ['sweet and sour pork', 'Sweet and sour pork 250'],
    ['chicken wings and hot sauce', 'Chicken wings 100 + Hot sauce 5'],
  ])('en: %s', (text, want) => { expect(read(text, 'en')).toBe(want) })
})

describe('picking from the list', () => {
  it('filters by type and puts everyday foods first', () => {
    const fish = searchFoods('', 'fr', 'fish')
    expect(fish.length).toBeGreaterThan(250)
    expect(fish.every((f) => f.c === 'fish')).toBe(true)
    expect(fish[0].r).toBeUndefined()
    expect(searchFoods('saumon fum', 'fr')[0].fr).toBe('Saumon fumé')
    expect(searchFoods('reblochon', 'en')[0].fr).toBe('Reblochon')
  })
})
