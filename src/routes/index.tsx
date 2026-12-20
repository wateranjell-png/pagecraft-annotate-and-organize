import {createFileRoute,ClientOnly} from '@tanstack/react-router';
import {lazy,Suspense} from 'react';
const Editor=lazy(()=>import('@/components/pdf-editor'));
export const Route=createFileRoute('/')({
 head:()=>({meta:[{title:'PDFどうにかしろ — PDFを、もっと自由に。'},{name:'description',content:'PDFの閲覧、文字・図形の追加、ページ編集、結合・分割、OCRができる日本語PDFエディタ。'},{property:'og:title',content:'PDFどうにかしろ — PDFを、もっと自由に。'},{property:'og:description',content:'見やすい3ペインの編集画面で、PDFの編集と整理をひとつに。'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=> <ClientOnly fallback={<div className="loading-editor">PDFどうにかしろ を準備しています…</div>}><Suspense fallback={<div className="loading-editor">PDFどうにかしろ を準備しています…</div>}><Editor/></Suspense></ClientOnly>
});
