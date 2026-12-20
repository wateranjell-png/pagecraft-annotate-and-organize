import {describe,it,expect} from 'vitest';
import {clonePage,insertPages,movePage,deletePage,rotatePage,pdfViewGestures,zoomPercent,type EditorPage} from '@/lib/pdf-editor';
const pages:EditorPage[]=['a','b','c'].map(id=>({id,image:'',width:595,height:842,rotation:0,title:id,annotations:[]}));
describe('PDFページ編集',()=>{
 it('スクロール・ピンチ・ダブルクリックでは倍率を変えず、スクロールは移動だけを行う',()=>{expect(pdfViewGestures.wheel.disabled).toBe(true);expect(pdfViewGestures.pinch.disabled).toBe(true);expect(pdfViewGestures.doubleClick.disabled).toBe(true);expect(pdfViewGestures.keyboard.disabled).toBe(true);expect(pdfViewGestures.trackPadPanning.disabled).toBe(false);});
 it('入力された倍率を反映し、空欄は元の倍率を維持する',()=>{expect(zoomPercent('150')).toBe(150);expect(zoomPercent('',125)).toBe(125);expect(zoomPercent('abc',125)).toBe(125);expect(zoomPercent('0')).toBe(20);expect(zoomPercent('400')).toBe(300);});
 it('指定位置へページを並べ替える',()=>{expect(movePage(pages,2,0).map(p=>p.id)).toEqual(['c','a','b']);expect(pages.map(p=>p.id)).toEqual(['a','b','c']);});
 it('指定ページだけ削除する',()=>expect(deletePage(pages,'b').map(p=>p.id)).toEqual(['a','c']));
 it('最後の1ページは削除しない',()=>expect(deletePage([pages[0]!],'a')).toHaveLength(1));
 it('90度ずつ回転し4回で元に戻る',()=>{let p=pages[0]!;p=rotatePage(p);expect(p.rotation).toBe(90);p=rotatePage(rotatePage(rotatePage(p)));expect(p.rotation).toBe(0);});
 it('切り取り・コピーしたページを指定した位置に貼り付ける',()=>{const other:EditorPage[]=['x','y'].map(id=>({...pages[0]!,id}));expect(insertPages(other,1,[pages[1]!]).map(p=>p.id)).toEqual(['x','b','y']);expect(insertPages(other,0,[pages[1]!]).map(p=>p.id)).toEqual(['b','x','y']);expect(insertPages(other,2,[pages[1]!]).map(p=>p.id)).toEqual(['x','y','b']);expect(other.map(p=>p.id)).toEqual(['x','y']);});
 it('貼り付けたページは元のページと別のコピーになる',()=>{const original:EditorPage={...pages[0]!,annotations:[{id:'n',type:'text',x:1,y:2,w:3,h:4,text:'メモ',color:'#000000',size:12,opacity:1}]};const copy=clonePage(original);expect(copy.id).not.toBe(original.id);expect(copy.annotations[0]?.id).not.toBe('n');expect(copy.annotations[0]?.text).toBe('メモ');expect(copy.title).toBe(original.title);});
});
