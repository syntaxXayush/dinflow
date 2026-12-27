'use strict'

// Check-ins use local calendar dates, including across daylight-saving changes.
const activity = (() => {
  const weeks = 14
  const habits = ['Gym', 'Move', 'Food', 'Dev']

  function iso(date) {
    const pad = n => String(n).padStart(2, '0')
    return [date.getFullYear(), pad(date.getMonth()+1), pad(date.getDate())].join('-')
  }

  function daysAgo(date, offset) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()-offset, 12)
  }

  function week(state, offset, now = new Date()) {
    if (!Number.isInteger(offset) || offset < 0 || offset >= weeks) throw RangeError('Invalid week')
    const days = Array.from({length: 7}, (_, i) => {
      const date = daysAgo(now, offset*7 + 6-i)
      const key = iso(date)
      const completed = habits.filter(habit => state.checks[key+'-'+habit])
      return {date, key, completed, steps: Number(state.steps[key]) || 0, km: Number(state.runs[key]) || 0}
    })
    const sum = read => days.reduce((total, day) => total + read(day), 0)
    return {days, checks: sum(d => d.completed.length), steps: sum(d => d.steps), km: sum(d => d.km)}
  }

  function streak(checks, habit, now = new Date()) {
    const checked = offset => checks[iso(daysAgo(now, offset))+'-'+habit]
    // An unfinished today doesn't break a streak that ran through yesterday.
    const start = checked(0) ? 0 : 1
    let length = 0
    while (checked(start + length)) length++
    return length
  }

  function editDay(state, key, completed, steps, km, now = new Date()) {
    const date = new Date(key+'T12:00:00')
    if (iso(date) !== key || date > daysAgo(now, 0) || date < daysAgo(now, weeks*7-1)) {
      throw RangeError('Choose a day within the last 14 weeks.')
    }
    if (!Number.isSafeInteger(steps) || steps < 0 || !Number.isFinite(km) || km < 0) {
      throw RangeError('Enter whole steps and a non-negative distance.')
    }
    const checks = {...state.checks}
    for (const habit of habits) {
      if (completed.includes(habit)) checks[key+'-'+habit] = true
      else delete checks[key+'-'+habit]
    }
    return {...state, checks, steps: {...state.steps, [key]: steps}, runs: {...state.runs, [key]: km}}
  }

  return {weeks, habits, iso, daysAgo, week, streak, editDay}
})()

if (typeof module !== 'undefined') module.exports = activity
