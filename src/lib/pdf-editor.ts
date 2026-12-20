import { PDFDocument, degrees } from 'pdf-lib';
import { desktopBuild, desktopOpen, desktopSaveTarget } from './desktop';

export type Tool = 'select' | 'text' | 'highlight' | 'rectangle' | 'ellipse' | 'comment' | 'pen';
// Only explicit controls change the scale. Scrolling pans instead.
export const pdfViewGestures = {wheel: {disabled: true}, pinch: {disabled: true}, doubleClick: {disabled: true}, keyboard: {disabled: true}, trackPadPanning: {disabled: false, velocityDisabled: true}};
export function zoomPercent(value: string | number, fallback = 100) {
  const number = typeof value === 'string' && !value.trim() ? NaN : Number(value);
  return Number.isFinite(number) ? Math.max(20, Math.min(300, Math.round(number))) : fallback;
}
export type Annotation = { id: string; type: Tool; x: number; y: number; w: number; h: number; text: string; color: string; size: number; opacity: number; font?: string; points?: {x:number;y:number}[] };
export type EditorPage = { id: string; image: string; width: number; height: number; rotation: number; title: string; annotations: Annotation[]; source?: Uint8Array; sourceIndex?: number };
export function movePage(pages: EditorPage[], from: number, to: number) {
  if (from < 0 || to < 0 || from >= pages.length || to >= pages.length) return pages;
  const next = [...pages]; const [p] = next.splice(from, 1); if(p) next.splice(to, 0, p); return next;
}
export function deletePage(pages: EditorPage[], id: string) { return pages.length > 1 ? pages.filter(p => p.id !== id) : pages; }
// A pasted page is a separate copy, so editing it never changes the page it came from.
export function clonePage(p: EditorPage): EditorPage { return {...p, id: crypto.randomUUID(), annotations: p.annotations.map(a => ({...a, id: crypto.randomUUID()}))}; }
export function insertPages(pages: EditorPage[], at: number, items: EditorPage[]) { const i = Math.max(0, Math.min(pages.length, at)); return [...pages.slice(0, i), ...items, ...pages.slice(i)]; }
export function rotatePage(p: EditorPage): EditorPage { return {...p, rotation: (p.rotation + 90) % 360}; }
export const palette = ['#3155d9', '#303747', '#ef6262', '#e6b842', '#5baf91', '#ae85dd'];
export function blankPage(): EditorPage {
  const c = document.createElement('canvas'); c.width = 595; c.height = 842; const ctx = c.getContext('2d')!; ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,595,842);
  return {id: crypto.randomUUID(), image:c.toDataURL(), width:595,height:842,rotation:0,title:'白紙ページ',annotations:[]};
}
export function samplePages(): EditorPage[] {
  const titles = ['事業計画の概要', '市場分析と機会', '成長戦略', '実行スケジュール', '収支計画'];
  return titles.map((title,i)=> {
    const p=blankPage(); const c=document.createElement('canvas'); c.width=1190;c.height=1684;const x=c.getContext('2d')!;x.scale(2,2);
    x.fillStyle='#fff';x.fillRect(0,0,595,842);
    const text=(s:string,a:number,b:number,size=10,color='#596174',bold=false)=>{x.fillStyle=color;x.font=`${bold?'600':'400'} ${size}px "Noto Sans JP", sans-serif`;x.fillText(s,a,b);};
    x.fillStyle='#3155d9';x.fillRect(48,46,24,5);text('BUSINESS PLAN 2025',82,52,9,'#3155d9',true);text('PDFどうにかしろ / サンプル',385,52,7,'#9097a8');
    text(i===0?'2025年度':`0${i+1}`,48,112,17,'#3155d9',true);text(i===0?'事業計画書':title,48,151,32,'#252d40',true);
    text('未来をつくる、一歩先のビジネスへ。',49,180,11,'#7d8494');
    x.strokeStyle='#e6e8ef';x.beginPath();x.moveTo(48,208);x.lineTo(547,208);x.stroke();
    text(`0${i+1}`,48,249,13,'#3155d9',true);text(title,80,249,17,'#2d3546',true);
    const lines=['本計画書は、2025年度における事業の方針と成長戦略をまとめたものです。','市場の変化を的確に捉え、お客様に新たな価値を提供することで、','持続可能な成長と、より良い未来の実現を目指します。'];
    lines.forEach((s,k)=>text(s,48,280+k*21,10));
    x.fillStyle='#f3f5fc';x.fillRect(48,354,499,93);
    const metrics=[['売上目標','¥120M','前年比 +24%'],['新規顧客獲得','1,500','前年比 +32%'],['顧客満足度','98%','目標値']];
    metrics.forEach((m,k)=>{const a=67+k*164;text(m[0]??'',a,378,9);text(m[1]??'',a,407,23,'#3155d9',true);text(m[2]??'',a,429,8,'#858ca0');});
    text('重点的に取り組む3つのテーマ',48,488,14,'#30394b',true);
    ['顧客体験の向上','デジタル化の推進','新たな市場への挑戦'].forEach((s,k)=>{text(`0${k+1}`,48,521+k*32,10,'#3155d9',true);text(s,81,521+k*32,11,'#41495b',true);text(['ニーズに寄り添うサービス設計','業務プロセスの効率化と価値創出','成長領域への積極的な展開'][k]??'',265,521+k*32,9);});
    text('売上成長の見通し',48,644,13,'#30394b',true);text('単位：百万円',460,644,8);
    for(let k=0;k<4;k++){const y=674+k*23;x.strokeStyle='#edf0f5';x.beginPath();x.moveTo(48,y);x.lineTo(547,y);x.stroke();}
    const bars=[34,46,58,72,90,114];bars.forEach((h,k)=>{x.fillStyle=k===5?'#3155d9':'#dbe2fa';x.fillRect(75+k*79,750-h*.7,38,h*.7);text(`${2020+k}`,78+k*79,768,8,'#8990a2');});
    x.strokeStyle='#e6e8ef';x.beginPath();x.moveTo(48,793);x.lineTo(547,793);x.stroke();text('2025年度 事業計画書  |  サンプル資料',48,814,7,'#979dac');text(`0${i+1} / 05`,516,814,7,'#979dac');
    return {...p,image:c.toDataURL(),title};
  });
}
export async function readPdf(file: File): Promise<{pages: EditorPage[]; outlines: {title:string;page:number}[]}> {
  const data = new Uint8Array(await file.arrayBuffer());
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url'); pdfjs.GlobalWorkerOptions.workerSrc=worker.default;
  const task = pdfjs.getDocument({data:data.slice(), cMapUrl:desktopBuild?'/pdfjs/cmaps/':'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/cmaps/', cMapPacked:true, standardFontDataUrl:desktopBuild?'/pdfjs/standard_fonts/':'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/standard_fonts/', ...(desktopBuild?{wasmUrl:'/pdfjs/wasm/'}:{})});
  const pdf=await task.promise;
  const pages: EditorPage[]=[];
  try {
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i);const view=page.getViewport({scale:1.6}); const c=document.createElement('canvas');c.width=view.width;c.height=view.height;
      await page.render({canvas:c,canvasContext:c.getContext('2d')!,viewport:view}).promise;
      pages.push({id:crypto.randomUUID(),image:c.toDataURL(),width:view.width/1.6,height:view.height/1.6,rotation:0,title:`ページ ${i}`,annotations:[],source:data,sourceIndex:i-1});
    }
    const outlines:{title:string;page:number}[]=[]; const list=await pdf.getOutline();
    const walk=async(items:NonNullable<typeof list>)=>{for(const item of items){let dest=item.dest;if(typeof dest==='string')dest=await pdf.getDestination(dest);let n=0;if(dest?.[0]) { try {n= typeof dest[0]==='number'?dest[0]:await pdf.getPageIndex(dest[0]);}catch{n=0;}}outlines.push({title:item.title,page:n});if(item.items.length)await walk(item.items);}};
    if(list)await walk(list); return {pages,outlines};
  } finally {await task.destroy();}
}
export async function paintPage(p: EditorPage, annotations=true) {
  const c=document.createElement('canvas'); const swap=p.rotation%180!==0; c.width=(swap?p.height:p.width)*2;c.height=(swap?p.width:p.height)*2; const ctx=c.getContext('2d')!;ctx.scale(2,2);
  const img=new Image();img.src=p.image;await img.decode();
  ctx.save();if(p.rotation===90){ctx.translate(p.height,0);ctx.rotate(Math.PI/2);}if(p.rotation===180){ctx.translate(p.width,p.height);ctx.rotate(Math.PI);}if(p.rotation===270){ctx.translate(0,p.width);ctx.rotate(-Math.PI/2);}ctx.drawImage(img,0,0,p.width,p.height);ctx.restore();
  if(annotations)for(const a of p.annotations){ctx.save();ctx.globalAlpha=a.opacity;ctx.fillStyle=a.color;ctx.strokeStyle=a.color;ctx.lineWidth=2;
    if(a.type==='text'||a.type==='comment'){ctx.font=`${a.size}px ${a.font??"sans-serif"}`;a.text.split('\n').forEach((s,i)=>ctx.fillText(s,a.x,a.y+a.size+i*a.size*1.4));}
    else if(a.type==='highlight'){ctx.globalAlpha=a.opacity*.35;ctx.fillRect(a.x,a.y,a.w,a.h);}
    else if(a.type==='ellipse'){ctx.beginPath();ctx.ellipse(a.x+a.w/2,a.y+a.h/2,Math.abs(a.w/2),Math.abs(a.h/2),0,0,Math.PI*2);ctx.stroke();}
    else if(a.type==='pen'&&a.points){ctx.beginPath();a.points.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();}
    else ctx.strokeRect(a.x,a.y,a.w,a.h);ctx.restore();
  }return c;
}
export async function exportPdf(pages: EditorPage[]) {
  const doc=await PDFDocument.create();const sources=new Map<Uint8Array, PDFDocument>();
  for(const p of pages){
    if(p.source&&p.sourceIndex!==undefined&&!p.annotations.length){let src=sources.get(p.source);if(!src){src=await PDFDocument.load(p.source);sources.set(p.source,src);}const [copy]=await doc.copyPages(src,[p.sourceIndex]);if(copy){copy.setRotation(degrees((copy.getRotation().angle+p.rotation)%360));doc.addPage(copy);}}
    else {const c=await paintPage(p);const image=await doc.embedPng(c.toDataURL());const out=doc.addPage([c.width/2,c.height/2]);out.drawImage(image,{x:0,y:0,width:c.width/2,height:c.height/2});}
  }return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'});
}
export async function deliverFile(blob:Blob,name:string){if(desktopBuild){const target=await desktopSaveTarget(name);if(target)await writeFile(target,blob);return;}const file=new File([blob],name,{type:blob.type});if(matchMedia('(pointer: coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return;}catch(e){if((e as DOMException).name==='AbortError')return;}}
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
// Saving straight to a file on disk needs the File System Access API (desktop Chrome and Edge, top-level pages only).
export type SaveHandle = {name: string; getFile(): Promise<File>; createWritable(): Promise<{write(data: Blob): Promise<void>; close(): Promise<void>}>; requestPermission?(options: {mode: 'readwrite'}): Promise<string>};
type Pickers = {showOpenFilePicker?: (options: object) => Promise<SaveHandle[]>; showSaveFilePicker?: (options: object) => Promise<SaveHandle>};
const pdfTypes = [{description: 'PDFファイル', accept: {'application/pdf': ['.pdf']}}];
const cancelled = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';
/** null: the browser has no picker, use a file input. Empty list: the user cancelled. */
export async function pickPdfFiles(): Promise<{file: File; handle: SaveHandle}[] | null> {
  if (desktopBuild) return desktopOpen();
  const w = window as unknown as Pickers; if (!w.showOpenFilePicker) return null;
  try { const handles = await w.showOpenFilePicker({multiple: true, types: pdfTypes}); return await Promise.all(handles.map(async handle => ({file: await handle.getFile(), handle}))); }
  catch (e) { return cancelled(e) ? [] : null; }
}
/** undefined: the browser has no picker, download instead. null: the user cancelled. */
export async function pickSaveTarget(name: string): Promise<SaveHandle | null | undefined> {
  if (desktopBuild) return desktopSaveTarget(name);
  const w = window as unknown as Pickers; if (!w.showSaveFilePicker) return undefined;
  try { return await w.showSaveFilePicker({suggestedName: name, types: pdfTypes}); }
  catch (e) { return cancelled(e) ? null : undefined; }
}
export async function allowWrite(handle: SaveHandle) { try { return !handle.requestPermission || await handle.requestPermission({mode: 'readwrite'}) === 'granted'; } catch { return false; } }
export async function writeFile(handle: SaveHandle, blob: Blob) { const out = await handle.createWritable(); await out.write(blob); await out.close(); }
