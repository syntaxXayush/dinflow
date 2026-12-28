'use strict'

// Exercise IDs are the positions in these lists. Append to keep existing logs valid.
const routines=(()=>{
  const rotation=['Push','Pull','Legs','Push','Pull','Legs','Recovery']
  const labels={
    Push:'Push · Chest, shoulder, triceps',
    Pull:'Pull · Back, biceps',
    Legs:'Legs · Quads, glutes, calves',
    Recovery:'Recovery and mobility'
  }
  const exercises={
    Push:[
      'Bench press · 3 × 6–10',
      'Overhead press · 3 × 8–12',
      'Incline dumbbell press · 3 × 8–12',
      'Lateral raise · 3 × 12–15',
      'Triceps pushdown · 3 × 10–15'
    ],
    Pull:[
      'Lat pulldown · 3 × 8–12',
      'Seated row · 3 × 8–12',
      'Face pull · 3 × 12–15',
      'Biceps curl · 3 × 10–15'
    ],
    Legs:[
      'Squat or leg press · 3 × 8–12',
      'Romanian deadlift · 3 × 8–12',
      'Lunge · 3 × 10 per side',
      'Leg curl · 3 × 10–15',
      'Calf raise · 3 × 12–20'
    ],
    Recovery:['Gentle walking','Stretching and recovery']
  }
  const group=key=>rotation[(new Date(key+'T12:00:00').getDay()+6)%7]
  const size=key=>exercises[group(key)].length
  return {rotation,exercises,group,size,plan:rotation.map(type=>labels[type])}
})()

const recipes=[
  {
    n:'Egg bhurji and roti',d:'Non-vegetarian',p:25,
    i:['eggs','onion','tomato'],
    how:'Sauté onion and tomato with spices. Add beaten eggs and stir over medium heat until fully cooked. Serve with roti.'
  },
  {
    n:'Chicken rice bowl',d:'Non-vegetarian',p:40,
    i:['chicken','rice','curd'],
    how:'Marinate chicken with curd, salt and spices. Cook chicken thoroughly to an internal temperature of 74°C. Serve with rice and vegetables.'
  },
  {
    n:'Fish curry',d:'Non-vegetarian',p:32,
    i:['fish','tomato','rice'],
    how:'Sauté onion, ginger, tomato and spices. Add water and fish, simmer until cooked through and serve with rice.'
  },
  {
    n:'Paneer bhurji',d:'Vegetarian',p:27,
    i:['paneer','tomato','onion'],
    how:'Sauté onion, tomato and spices. Crumble paneer in and cook for 4 to 5 minutes. Serve with roti.'
  },
  {
    n:'Soya chunk pulao',d:'Vegetarian',p:28,
    i:['soya','rice','peas'],
    how:'Boil and squeeze soya chunks. Cook with spices, vegetables and rice until tender.'
  },
  {
    n:'Moong dal chilla with curd',d:'Vegetarian',p:24,
    i:['moong','curd','onion'],
    how:'Soak moong dal, blend with ginger and spices, mix in onion and make thin pancakes on a hot pan. Serve with curd.'
  }
]
if(typeof module!=='undefined')module.exports=routines
