'use strict'

// Unsaved drafts stay in memory and never enter the planner or a backup.
const memories=(()=>{
  const drafts=new Map()
  const faces=['☀','☁','♡','☾','☂']
  let count=8
  function view(day){
    const item=drafts.get(day.date)||day.moment||{text:'',mood:'Calm',photo:''}
    const recent=lifeStore.days.filter(d=>d.moment)
    return `<div class="split lifeSplit"><section class="card">
      <div class="heading"><h2>One line a day</h2><span class="tag" id="charLeft">${item.text.length} / 500</span></div>
      <form id="momentForm">
        <label class="field journalPage">What do you want to remember?
        <textarea required maxlength="500" rows="4" name="thought" placeholder="Today I noticed…">${safe(item.text)}</textarea></label>
        <fieldset class="moods"><legend>How did it feel?</legend>
        ${life.moods.map((name,i)=>`<label><input type="radio" name="mood" value="${name}" ${item.mood===name?'checked':''}><span aria-hidden="true">${faces[i]}</span>${name}</label>`).join('')}</fieldset>
        <img id="memoryPreview" alt="Attached memory" ${item.photo?'src="'+item.photo+'"':'hidden'}>
        <div class="heading"><button type="button" class="textButton" id="addPhoto">${icon(13)} ${item.photo?'Replace':'Add'} photo</button>
        <button type="button" id="dropPhoto" class="textButton removeLife" ${item.photo?'':'hidden'}>Remove photo</button>
        <input type="file" accept="image/*" id="photoFile" hidden></div>
        <div class="buttons"><button class="primary" id="keepMoment">${day.moment?'Update moment':'Save moment'} ${icon(7)}</button>
        ${day.moment?'<button class="secondary" type="button" id="shareMoment">Share text</button><button type="button" class="textButton removeLife" id="forgetMoment">Delete</button>':''}</div>
        <small id="draftHint" ${drafts.has(day.date)?'':'hidden'}>Unsaved · Save before closing the app.</small>
      </form></section>
      <aside><section class="card"><div class="heading"><h2>Memory Wall</h2><span class="tag">${recent.length} saved</span></div>
      ${recent.length?`<div class="memoryWall">${recent.slice(0,count).map(({date,moment:m})=>
        `<button data-pick="${date}" class="memory mood${life.moods.indexOf(m.mood)}">
          ${m.photo?`<img alt="" loading="lazy" src="${m.photo}">`:''}
          <small>${date} · ${m.mood}</small><span>${safe(m.text)}</span></button>`).join('')}</div>
        ${recent.length>count?'<button class="textButton" id="moreMoments">Show earlier moments</button>':''}`:
        `<div class="emptyWall"><img src="./pip.webp" alt=""><b>Your first page is waiting</b><p>Write a thought, pick a mood and come back to it any day.</p></div>`}
      </section></aside></div>`
  }
  async function resize(file){
    if(file.size>20000000)throw Error('Choose a smaller image.')
    const url=URL.createObjectURL(file)
    try{
      const img=new Image()
      img.src=url
      await img.decode()
      const canvas=document.createElement('canvas')
      const scale=Math.min(1,720/Math.max(img.width,img.height))
      canvas.width=Math.max(1,Math.round(img.width*scale))
      canvas.height=Math.max(1,Math.round(img.height*scale))
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
      for(const quality of [.78,.58,.38]){
        const data=canvas.toDataURL('image/jpeg',quality)
        if(data.length<=260000)return data
      }
    }finally{URL.revokeObjectURL(url)}
    throw Error('Choose a smaller image.')
  }
  function mount(key){
    const form=el('momentForm'),keep=el('keepMoment'),preview=el('memoryPreview')
    const saved=lifeStore.day(key).moment
    function remember(){
      const row={text:form.elements.thought.value,mood:form.elements.mood.value,photo:preview.hidden?'':preview.src}
      drafts.set(key,row)
      el('charLeft').textContent=row.text.length+' / 500'
      el('draftHint').hidden=false
      return row
    }
    form.oninput=e=>{if(e.target.name)remember()}
    function image(data){
      preview.hidden=!data
      if(data)preview.src=data
      else preview.removeAttribute('src')
      el('dropPhoto').hidden=!data
      el('addPhoto').innerHTML=icon(13)+(data?' Replace photo':' Add photo')
      remember()
    }
    el('addPhoto').onclick=()=>el('photoFile').click()
    el('dropPhoto').onclick=()=>image('')
    el('photoFile').onchange=async e=>{
      const file=e.target.files[0]
      if(!file)return
      e.target.value=''
      keep.disabled=true
      try{
        const data=await resize(file)
        if(form.isConnected)image(data)
      }catch{lifeView.error('Try a smaller JPEG or PNG. Your note is still here.')}
      finally{keep.disabled=false}
    }
    form.onsubmit=async e=>{
      e.preventDefault()
      const row=remember()
      if(!row.text.trim())return lifeView.error('Write a thought before saving.')
      keep.disabled=true
      const success=await lifeView.save(key,'moment',{...row,text:row.text.trim()},'Moment saved',()=>drafts.delete(key))
      if(success)motion.cheer()
      else keep.disabled=false
    }
    if(el('moreMoments'))el('moreMoments').onclick=()=>{count+=12;draw()}
    if(!saved)return
    el('forgetMoment').onclick=()=>{
      if(confirm('Delete the saved moment and draft for '+key+'?'))lifeView.save(key,'moment',undefined,'Moment deleted',()=>drafts.delete(key))
    }
    el('shareMoment').onclick=async()=>{
      const text=saved.text+'\n— '+lifeView.label(key)
      if(!confirm('Share only the saved text and date? Your photo and unsaved edits stay private.'))return
      try{
        if(navigator.share)await navigator.share({text})
        else{await navigator.clipboard.writeText(text);notify('Copied to clipboard')}
      }catch(e){if(e.name!=='AbortError')showSheet('Share text','<textarea readonly rows="6">'+safe(text)+'</textarea>')}
    }
  }
  return {view,mount,clear:()=>drafts.clear()}
})()
