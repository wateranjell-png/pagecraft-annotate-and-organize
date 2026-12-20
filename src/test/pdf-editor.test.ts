import {describe,it,expect} from 'vitest';
import {movePage,deletePage,rotatePage,type EditorPage} from '@/lib/pdf-editor';
const pages:EditorPage[]=['a','b','c'].map(id=>({id,image:'',width:595,height:842,rotation:0,title:id,annotations:[]}));
describe('PDFページ編集',()=>{
 it('指定位置へページを並べ替える',()=>{expect(movePage(pages,2,0).map(p=>p.id)).toEqual(['c','a','b']);expect(pages.map(p=>p.id)).toEqual(['a','b','c']);});
 it('指定ページだけ削除する',()=>expect(deletePage(pages,'b').map(p=>p.id)).toEqual(['a','c']));
 it('最後の1ページは削除しない',()=>expect(deletePage([pages[0]!],'a')).toHaveLength(1));
 it('90度ずつ回転し4回で元に戻る',()=>{let p=pages[0]!;p=rotatePage(p);expect(p.rotation).toBe(90);p=rotatePage(rotatePage(rotatePage(p)));expect(p.rotation).toBe(0);});
});
