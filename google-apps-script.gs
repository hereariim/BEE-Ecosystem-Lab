// Script lié au Google Sheets. Exécuter setup une fois.
const THEMES={forest:['Forêt','Cultures','Végétation basse','Sol nu','Eau'],urban:['Bâti','Végétation','Sol nu','Eau'],atoll:['Végétation terrestre','Sable et sol nu','Bâti','Eau peu profonde','Eau profonde']};
const HEAD=['annotation_id','student','theme','label','class_name','date','geometry','received_at'];
function setup(){const ss=SpreadsheetApp.getActiveSpreadsheet();PropertiesService.getScriptProperties().setProperty('SHEET_ID',ss.getId());for(const k of Object.keys(THEMES)){const sh=ss.getSheetByName(k)||ss.insertSheet(k);if(!sh.getLastRow())sh.appendRow(HEAD);} }
function reply(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function authorize(key){const expected=PropertiesService.getScriptProperties().getProperty('SESSION_CODE');if(!expected||key!==expected)throw Error('Code session incorrect');}
function doPost(e){let lock;try{const d=JSON.parse(e.postData.contents);authorize(d.code);const t=d.theme; if(!THEMES[t]||!Array.isArray(d.features)||d.features.length>200||!d.features.length)throw Error('Lot invalide');const student=String(d.student||'').trim();if(!student||student.length>60||/^[=+@-]/.test(student))throw Error('Pseudonyme invalide');const rows=d.features.map(f=>{const p=f.properties,g=f.geometry;const ring=g&&g.coordinates&&g.coordinates[0];if(p.theme!==t||!Number.isInteger(p.label)||THEMES[t][p.label]!==p.class_name||!/^\d+-[a-z0-9]+$/.test(p.annotation_id)||g.type!=='Polygon'||g.coordinates.length!==1||!Array.isArray(ring)||ring.length<4||ring.length>500||!ring.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=180&&Math.abs(v[1])<=90)||JSON.stringify(ring[0])!==JSON.stringify(ring[ring.length-1])||!/^\d{4}-\d{2}-\d{2}$/.test(p.date||''))throw Error('Annotation invalide : date obligatoire');return [p.annotation_id,student,t,p.label,p.class_name,p.date,JSON.stringify(g),new Date()];});lock=LockService.getScriptLock();lock.waitLock(30000);const sh=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName(t);const ids=new Set(sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,1).getValues().flat().map(String):[]);const fresh=rows.filter(r=>{if(ids.has(r[0]))return false;ids.add(r[0]);return true});if(fresh.length)sh.getRange(sh.getLastRow()+1,1,fresh.length,HEAD.length).setValues(fresh);return reply({ok:true,added:fresh.length,total:rows.length});}catch(err){return reply({ok:false,error:String(err.message)});}finally{if(lock&&lock.hasLock())lock.releaseLock();}}
// Raw annotations remain immutable; partition the entire shared snapshot on read.
// Install polygon-clipping 0.15.7 UMD in a separate Apps Script file (see setup).
function partitionFeatures(rows,t,timezone){
  if(typeof polygonClipping==='undefined')throw Error('Installer polygon-clipping 0.15.7 dans Apps Script.');
  const pc=polygonClipping, cells=[];
  for(const r of rows){
    const g=JSON.parse(r[6]), date=r[5] instanceof Date?Utilities.formatDate(r[5],timezone,'yyyy-MM-dd'):String(r[5]);
    const p={annotation_id:String(r[0]),theme:t,label:Number(r[3]),class_name:r[4],date};
    let remaining=g.type==='Polygon'?[g.coordinates]:g.coordinates;
    const next=[];
    for(const c of cells){
      if(c.date!==date){next.push(c);continue;}
      const overlap=pc.intersection(c.geometry,remaining);
      if(!overlap.length){next.push(c);continue;}
      const rest=pc.difference(c.geometry,remaining);
      if(rest.length)next.push({...c,geometry:rest});
      next.push({geometry:overlap,date,labels:[...new Set([...c.labels,p.label])],ids:[...new Set([...c.ids,p.annotation_id])]});
      remaining=pc.difference(remaining,c.geometry);
    }
    if(remaining.length)next.push({geometry:remaining,date,labels:[p.label],ids:[p.annotation_id]});
    cells.splice(0,cells.length,...next);
  }
  const features=[],conflicts=[];
  for(const c of cells)for(const coordinates of c.geometry){
    const conflict=c.labels.length!==1;
    const hash=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify([c.date,c.ids.slice().sort(),coordinates])).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
    const f={type:'Feature',geometry:{type:'Polygon',coordinates},properties:{annotation_id:'partition-'+hash,theme:t,label:conflict?-1:c.labels[0],class_name:conflict?'Conflit':THEMES[t][c.labels[0]],date:c.date,source_ids:c.ids,conflict}};
    (conflict?conflicts:features).push(f);
  }
  return {features,conflicts};
}
function doGet(e){let lock;try{authorize(e.parameter.code);const t=e.parameter.theme;if(!THEMES[t])throw Error('Thème invalide');lock=LockService.getScriptLock();lock.waitLock(30000);const ss=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));const rows=ss.getSheetByName(t).getDataRange().getValues().slice(1);const timezone=ss.getSpreadsheetTimeZone();lock.releaseLock();const result=partitionFeatures(rows,t,timezone);return reply({ok:true,type:'FeatureCollection',features:result.features,conflicts:result.conflicts});}catch(err){return reply({ok:false,error:String(err.message)});}finally{if(lock&&lock.hasLock())lock.releaseLock();}}
