'use strict'

const planner = (()=>{
  function monthly(expense){
    const days = expense.cycle==='daily' ? expense.days : 1
    return Math.round(expense.amount*100)*days/100
  }
  function budget(income,expenses){
    const spent = expenses.reduce((total,e)=>total+Math.round(monthly(e)*100),0)/100
    return {spent,left:(Math.round(income*100)-Math.round(spent*100))/100}
  }
  function rank(recipes,diet,query){
    const terms = query.toLowerCase().split(',').map(item=>item.trim()).filter(Boolean)
    return recipes.filter(recipe=>recipe.d===diet).map(recipe=>({
      ...recipe,
      score:recipe.i.filter(i=>terms.some(term=>term.includes(i)||i.includes(term))).length
    })).sort((a,b)=>b.score-a.score)
  }
  function greeting(hour){
    if(hour<5) return 'Hello'
    if(hour<12) return 'Good morning'
    if(hour<17) return 'Good afternoon'
    return 'Good evening'
  }
  return {budget,monthly,rank,greeting}
})()
if(typeof module!=='undefined') module.exports=planner
