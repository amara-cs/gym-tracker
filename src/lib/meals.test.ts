import { beforeAll, describe, expect, it } from 'vitest'
import { FOODS, getFood, loadLibrary, namesOf, searchFoods } from './foods'
import { average, formatAmount, gapsFor, NUTRIENTS, parseMeal, SWAP_FOODS, swapsFor, targetsFor, totals } from './meals'

beforeAll(() => loadLibrary())

const read = (s: string, lang: 'en' | 'fr' = 'en') => Object.fromEntries(parseMeal(s, lang).items.map((i) => [i.food, i.g]))

const names = (s: string, lang: 'en' | 'fr' = 'en') => parseMeal(s, lang).items.map((i) => getFood(i.food)![lang])

describe('reading meals', () => {
  it('reads her example', () => {
    expect(parseMeal('chicken and pasta', 'en')).toEqual({ items: [{ food: 'chicken-breast', g: 130 }, { food: 'pasta', g: 180 }], unknown: [] })
  })

  it('reads French, with accents, ligatures and apostrophes', () => {
    expect(read('J’ai mangé du poulet, des pâtes et une salade', 'fr')).toEqual({ 'chicken-breast': 130, pasta: 180, lettuce: 50 })
    expect(read('2 œufs, 3 tranches de jambon et du fromage blanc', 'fr')).toEqual({ egg: 100, ham: 120, 'fromage-blanc': 150 })
    expect(read('yaourt à la grecque avec flocons d’avoine', 'fr')).toEqual({ 'greek-yogurt': 125, oats: 50 })
    expect(read('poireaux et gâteaux', 'fr')).toEqual({ leek: 120, cake: 90 })
  })

  it('works in either language whatever the app language', () => {
    expect(read('poulet and riz', 'en')).toEqual(read('chicken et rice', 'fr'))
  })

  it('uses the amounts she gives', () => {
    expect(read('200g rice')).toEqual({ rice: 200 })
    expect(read('pasta 250 g, 1 egg')).toEqual({ pasta: 250, egg: 50 })
    expect(read('150 g de poulet et 2 bananes', 'fr')).toEqual({ 'chicken-breast': 150, banana: 240 })
    expect(read('half an avocado')).toEqual({ avocado: 70 })
    expect(read('une demi baguette', 'fr')).toEqual({ baguette: 125 })
    expect(read('2 cuillères à soupe d’huile d’olive', 'fr')).toEqual({ 'olive-oil': 30 })
    expect(read('un grand bol de riz', 'fr')).toEqual({ rice: 210 })
    expect(read('1,5 kg de pommes', 'fr')).toEqual({ apple: 1500 })
  })

  it('prefers the longest name', () => {
    expect(Object.keys(read('peanut butter toast'))).toEqual(['peanut-butter', 'baguette'])
    expect(Object.keys(read('sweet potato and green beans'))).toEqual(['sweet-potato', 'green-beans'])
    expect(Object.keys(read('pain au chocolat', 'fr'))).toEqual(['pain-choc'])
    expect(Object.keys(read('pain et chocolat', 'fr'))).toEqual(['baguette', 'chocolate'])
    expect(Object.keys(read('fish and chips'))).toEqual(['breaded-fish', 'fries'])
    expect(Object.keys(read('pâtes complètes au thon', 'fr'))).toEqual(['wholewheat-pasta', 'tuna-can'])
  })

  it('splits dishes made of several foods', () => {
    expect(Object.keys(read('poke bowl'))).toEqual(['rice', 'salmon', 'avocado', 'carrots'])
  })

  it('does not count the filling twice', () => {
    expect(Object.keys(read('spaghetti bolo'))).toEqual(['bolognese'])
    expect(names('sandwich au poulet et une pomme', 'fr')).toEqual(['Sandwich poulet crudités', 'Pomme'])
    expect(read('poke saumon', 'fr').salmon).toBe(80)
    expect(Object.keys(read('chicken salad and a sandwich'))).toEqual(['chicken-breast', 'lettuce', 'sandwich'])
  })

  it('forgives typos and says what it does not know', () => {
    expect(Object.keys(read('chiken and brocolli'))).toEqual(['chicken-breast', 'broccoli'])
    expect(parseMeal('grilled chicken with zxqwerty', 'en').unknown).toEqual(['zxqwerty'])
    expect(parseMeal('un café et un verre d’eau', 'fr')).toEqual({ items: [], unknown: [] })
  })

  it('raisin means grapes in French and dried fruit in English', () => {
    expect(Object.keys(read('raisins', 'fr'))).toEqual(['grapes'])
    expect(Object.keys(read('raisins', 'en'))).toEqual(['raisins'])
  })

  it('reads every food by its own name in both languages', () => {
    const wrong: string[] = []
    for (const f of FOODS) for (const lang of ['en', 'fr'] as const) for (const n of namesOf(f, lang)) {
      const got = parseMeal(n, lang)
      if (got.unknown.length || got.items.length !== 1 || got.items[0].food !== f.k) wrong.push(`${lang}: ${n} (${f.k}) read as ${got.items.map((i) => i.food)} ${got.unknown}`)
    }
    expect(wrong).toEqual([])
  })
})

describe('meal advice', () => {
  const targets = targetsFor(60)

  it('adds up nutrients per portion', () => {
    const t = totals([{ food: 'pasta', g: 180 }, { food: 'chicken-breast', g: 130 }])
    expect(t[1]).toBeCloseTo(56.5, 1)
    expect(t[0]).toBeCloseTo(50.1, 1)
    expect(average([[{ food: 'pasta', g: 100 }], [], [{ food: 'pasta', g: 300 }]])[1]).toBeCloseTo(62.8, 1)
  })

  it('suggests foods for the biggest gaps without repeating or offering what she already ate', () => {
    const items = [{ food: 'pasta', g: 180 }, { food: 'chicken-breast', g: 130 }]
    const gaps = gapsFor(totals(items), targets, { eaten: items.map((i) => i.food), hidden: ['lentils'] })
    expect(gaps).toHaveLength(3)
    const keys = gaps.flatMap((g) => g.foods.map((f) => f.food.k))
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).not.toContain('pasta')
    expect(keys).not.toContain('lentils')
    for (const g of gaps) expect(g.foods.length).toBeGreaterThan(0)
  })

  it('always has at least two ideas for every nutrient, cheap ones included', () => {
    NUTRIENTS.forEach((n, i) => {
      const have = targets.map((t, j) => (j === i ? 0 : t))
      for (const cheapOnly of [false, true]) {
        const [gap] = gapsFor(have, targets, { week: true, cheapOnly })
        expect(gap.nutrient.key).toBe(n.key)
        expect(gap.foods.length, `${n.key} cheap=${cheapOnly}`).toBeGreaterThanOrEqual(2)
      }
    })
  })

  it('leaves omega-3 out of a single day and stays quiet when everything is covered', () => {
    expect(gapsFor(targets.map((t, i) => (NUTRIENTS[i].key === 'omega3' ? 0 : t)), targets)).toEqual([])
    expect(gapsFor(targets, targets, { week: true })).toEqual([])
  })

  it('offers cheaper swaps from real foods', () => {
    for (const k of SWAP_FOODS) expect(getFood(k), k).toBeDefined()
    const [s] = swapsFor(['salmon', 'pasta'])
    expect(s.from.k).toBe('salmon')
    expect(s.to.map((x) => x.food.k)).toEqual(['sardines', 'mackerel'])
  })

  it('finds foods by hand and formats amounts', () => {
    expect(searchFoods('poul', 'fr')[0].fr).toMatch(/poulet/i)
    expect(formatAmount(1250.4, 'mg', 'en')).toBe('1,250 mg')
    expect(formatAmount(4.25, 'g', 'en')).toBe('4.3 g')
  })
})
