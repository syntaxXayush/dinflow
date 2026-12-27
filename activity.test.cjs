const {test} = require('node:test')
const assert = require('node:assert/strict')
const {daysAgo, iso, week, streak, editDay} = require('./activity.js')

const empty = () => ({profile: {name: 'Pip'}, checks: {}, steps: {}, runs: {}, expenses: [{amount: 20}]})
const now = new Date(2026, 0, 2, 0, 30)

test('14 pages cover 98 unique local dates, ending today and crossing New Year', () => {
  const dates = Array.from({length: 14}, (_, i) => week(empty(), 13-i, now).days)
    .flat().map(day => day.key)
  assert.equal(new Set(dates).size, 98)
  assert.equal(dates[0], '2025-09-27')
  assert.deepEqual(dates.slice(-3), ['2025-12-31', '2026-01-01', '2026-01-02'])
  for (const offset of [-1, 0.5, 14]) assert.throws(() => week(empty(), offset, now), RangeError)
})

test('leap days and clock changes do not skip a date', () => {
  assert.equal(iso(daysAgo(new Date(2024, 2, 1), 1)), '2024-02-29')
  const spring = new Date(2026, 2, 9, 0, 30)
  assert.equal(streak({'2026-03-08-Gym': true}, 'Gym', spring), 1)
  const autumn = new Date(2026, 10, 1, 23, 30)
  assert.equal(streak({'2026-10-31-Gym': true}, 'Gym', autumn), 1)
})

test('editing yesterday replaces just its check-ins and movement in a v1 backup', () => {
  const state = empty()
  state.checks = {'2026-01-02-Move': true, '2026-01-01-Gym': true, '2025-12-26-Dev': true}
  state.steps = {'2026-01-02': 120, '2026-01-01': 40, '2025-12-26': 200}
  state.runs = {'2026-01-02': 1.5}
  const before = structuredClone(state)
  const next = editDay(state, '2026-01-01', ['Dev', 'Food'], 6123, 2.75, now)
  assert.deepEqual(state, before)
  assert.deepEqual(next.profile, state.profile)
  assert.deepEqual(next.expenses, state.expenses)
  const result = week(JSON.parse(JSON.stringify(next)), 0, now)
  assert.deepEqual(result.days[5].completed, ['Food', 'Dev'])
  assert.deepEqual(result.days[6].completed, ['Move'])
  assert.equal(result.checks, 3)
  assert.equal(result.steps, 6243)
  assert.equal(result.km, 4.25)
  assert.equal(week(next, 1, now).checks, 1)
  assert.equal(week(next, 1, now).steps, 200)
})

test('saving the oldest visible date works, future, invalid and older dates fail', () => {
  const state = editDay(empty(), '2025-09-27', ['Gym'], 0, 0, now)
  assert.equal(week(state, 13, now).checks, 1)
  for (const day of ['2025-09-26', '2026-01-03', '2025-11-31', 'invalid']) {
    assert.throws(() => editDay(state, day, [], 0, 0, now), RangeError)
  }
})

test('movement values must be non-negative, with whole steps', () => {
  for (const [steps, km] of [[-1, 0], [1.25, 0], [NaN, 1], [1, -1], [0, Infinity]]) {
    assert.throws(() => editDay(empty(), iso(now), [], steps, km, now), RangeError)
  }
})

test('streaks can exceed a year, skip an unfinished today and stop at the first gap', () => {
  const checks = {}
  for (let i = 1; i <= 400; i++) checks[iso(daysAgo(now,i))+'-Dev'] = true
  assert.equal(streak(checks, 'Dev', now), 400)
  checks['2026-01-02-Dev'] = true
  assert.equal(streak(checks, 'Dev', now), 401)
  checks['2026-01-01-Dev'] = false
  assert.equal(streak(checks, 'Dev', now), 1)
  assert.equal(streak(checks, 'Gym', now), 0)
})
