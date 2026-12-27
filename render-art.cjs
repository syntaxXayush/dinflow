const fs = require('node:fs')
const robot = require('./pip.js')
fs.mkdirSync('art', {recursive:true})
fs.writeFileSync('art/dinflow.svg',robot('Today',true))
for(const name of ['Gym','Move','Food','Dev','Money']){
  fs.writeFileSync('art/'+name.toLowerCase()+'.svg',robot(name))
}
