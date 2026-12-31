'use strict'

// Separate from dinflow-v1. Planner sync and the suggestion endpoint never see this database.
const lifeStore=(()=>{
  let db,revision=0,days
  function open(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('dinflow-life',1)
      request.onupgradeneeded=()=>{
        request.result.createObjectStore('days',{keyPath:'date'})
        request.result.createObjectStore('meta')
      }
      request.onsuccess=()=>{
        db=request.result
        db.onversionchange=()=>db.close()
        resolve()
      }
      request.onerror=()=>reject(request.error)
    })
  }
  async function load(){
    if(!db)await open()
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(['days','meta'])
      const records=tx.objectStore('days').getAll()
      const rev=tx.objectStore('meta').get('revision')
      tx.onabort=()=>reject(tx.error)
      tx.oncomplete=()=>{
        try{
          days=records.result.map(life.validate).reverse()
          revision=rev.result||0
          resolve()
        }catch(error){reject(error)}
      }
    })
  }
  function save(next,single){
    const expected=revision
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['days','meta'],'readwrite')
      const store=tx.objectStore('days'),meta=tx.objectStore('meta')
      const rev=meta.get('revision')
      let stale=false
      rev.onsuccess=()=>{
        if((rev.result||0)!==expected){stale=true;tx.abort();return}
        if(single){
          const item=next.find(d=>d.date===single)
          if(item)store.put(item)
          else store.delete(single)
        }else{
          store.clear()
          for(const item of next)store.put(item)
        }
        meta.put(expected+1,'revision')
      }
      tx.onabort=()=>reject(Error(stale?'Another tab changed Life. Reload before saving.':'Could not save. Check available storage.'))
      tx.oncomplete=()=>{revision=expected+1;days=next;resolve()}
    })
  }
  const day=date=>days.find(d=>d.date===date)||{date}
  function change(date,field,value){
    const updated={...day(date)}
    if(value===undefined || Array.isArray(value)&&!value.length)delete updated[field]
    else updated[field]=structuredClone(value)
    life.validate(updated)
    const next=days.filter(d=>d.date!==date)
    if(Object.keys(updated).length>1)next.push(updated)
    return save(next.sort((a,b)=>b.date.localeCompare(a.date)),date)
  }
  return {load,day,change,get days(){return days},
    backup:()=>JSON.stringify({format:'dinflow-life-1',days}),
    restore:text=>save(life.readBackup(text).sort((a,b)=>b.date.localeCompare(a.date)))}
})()
