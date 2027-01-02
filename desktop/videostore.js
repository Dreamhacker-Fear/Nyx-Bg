// one video file, kept in the app's own database
const nyxVideo=(()=>{const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('nyxVideo',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const run=async(mode,f)=>{const db=await open();return new Promise((ok,no)=>{const t=db.transaction('v',mode),r=f(t.objectStore('v'));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>{db.close();no(t.error)}})};
 return{get:()=>run('readonly',s=>s.get('file')),set:file=>run('readwrite',s=>s.put(file,'file'))}})();
