'use strict'

// Only explicit-submit forms need drafts. Nothing here enters an export or sync.
const drafts=(()=>{
  const fields={
    practice:['note','minutes'],
    solveForm:['problem'],
    expense:['exname','examount','category','excycle','exdays']
  }
  const memory=new Map()
  const key=id=>'dinflow-draft-'+id
  function clear(id){
    memory.delete(id)
    try{sessionStorage.removeItem(key(id))}catch{}
  }
  function reset(){Object.keys(fields).forEach(clear)}
  function load(id){
    let record=memory.get(id)
    try{record??=JSON.parse(sessionStorage.getItem(key(id)))}catch{}
    if(!record || (id!=='expense' && record.date!==today()) ||
      !fields[id].every(name=>typeof record.values?.[name]==='string')){
      clear(id)
      return null
    }
    return record.values
  }
  function remember(event){
    const form=event.target.form
    if(!form || !Object.hasOwn(fields,form.id))return
    const id=form.id
    const values=Object.fromEntries(fields[id].map(name=>[name,form.elements.namedItem(name).value]))
    const record={date:today(),values}
    memory.set(id,record)
    try{sessionStorage.setItem(key(id),JSON.stringify(record))}catch{}
    form.nextElementSibling.hidden=false
  }
  function restore(){
    for(const [id,names] of Object.entries(fields)){
      const form=el(id)
      if(!form)continue
      const values=load(id)
      const footer=document.createElement('div')
      footer.className='draftStatus'
      footer.hidden=!values
      footer.innerHTML='<small>Unsaved draft in this tab</small><button type="button" class="textButton">Discard</button>'
      form.after(footer)
      footer.querySelector('button').onclick=()=>{
        clear(id)
        form.reset()
        if(id==='expense'){
          el('exname').setCustomValidity('')
          updateFrequency()
        }
        footer.hidden=true
        form.elements[0].focus()
      }
      if(!values)continue
      for(const name of names){
        const field=form.elements.namedItem(name)
        if(field.tagName==='SELECT' && !Array.from(field.options).some(o=>o.value===values[name]))continue
        field.value=values[name]
      }
      if(id==='expense')updateFrequency()
    }
  }
  function updateFrequency(){
    el('daysField').hidden=el('excycle').value==='monthly'
    el('exdays').disabled=el('daysField').hidden
  }
  document.getElementById('view').addEventListener('input',remember)
  document.getElementById('view').addEventListener('change',remember)
  return {clear,reset,restore,updateFrequency}
})()
