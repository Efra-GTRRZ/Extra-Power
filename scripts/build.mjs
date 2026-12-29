import {mkdir,rm,cp} from 'node:fs/promises';
await rm('public',{recursive:true,force:true});
await mkdir('public',{recursive:true});
for(const f of ['index.html','efra.html','power-blog.html','vl.html','assets'])await cp(f,'public/'+f,{recursive:true});
console.log('Recursos del Worker preparados.');
