const DB='aether-studio-v1',STORE='projects';
function open(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{req.result.createObjectStore(STORE,{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);})}
async function operation(mode,fn){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),request=fn(tx.objectStore(STORE));let result;request.onsuccess=()=>result=request.result;request.onerror=()=>reject(request.error);tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Storage operation was cancelled.'))})}finally{db.close()}}
export const allProjects=()=>operation('readonly',s=>s.getAll())
export const saveProject=p=>operation('readwrite',s=>s.put(p))
export const deleteProject=id=>operation('readwrite',s=>s.delete(id))
