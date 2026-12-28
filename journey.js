'use strict'

const journey = (()=>{
  const categories = ['Other','Home','Food','Travel','Subscriptions','Leisure']
  const outfits = ['Classic','Power','Sprint','Chef','Hacker']
  function progress(checks,day){
    const earned = new Set()
    let total = 0
    for(const [key,checked] of Object.entries(checks)){
      if(checked && key.slice(0,10)<=day){
        total++
        earned.add(key.slice(11))
      }
    }
    return {total,earned,level:1+Math.floor(total/4),night:total>=7}
  }
  function menu(recipes,diet,menus,day){
    const options = recipes.filter(r=>r.d===diet)
    return options[menus?.[diet]?.[day]??day%options.length]
  }
  function validMenus(menus){
    return menus && typeof menus==='object' && !Array.isArray(menus) &&
      Object.entries(menus).every(([diet,week])=>['Vegetarian','Non-vegetarian'].includes(diet) &&
        Array.isArray(week) && week.length===7 && week.every(i=>[0,1,2].includes(i)))
  }
  function breakdown(expenses,monthly){
    const totals = categories.map(()=>0)
    for(const expense of expenses){
      totals[categories.indexOf(expense.category||'Other')]+=Math.round(monthly(expense)*100)
    }
    return totals.map((value,i)=>({i,name:categories[i],amount:value/100})).filter(row=>row.amount>0)
  }
  function remaining(timer,now){
    return timer.end ? Math.max(0,Math.min(timer.duration,timer.end-now)) : timer.left
  }
  return {categories,outfits,progress,menu,validMenus,breakdown,remaining}
})()
if(typeof module!=='undefined') module.exports=journey
