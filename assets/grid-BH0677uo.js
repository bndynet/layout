import{C as n}from"./CodeBlock-BwvOtldr.js";import{_ as d}from"./DemoCanvas.vue_vue_type_style_index_0_lang-mvRp4Gmg.js";import{d as s,o as l,c,a as t,b as o,e as a}from"./index-DgCkxhf4.js";import{_ as p}from"./computeLayout-BAq7PFBH.js";import"./renderer-CdajDCtS.js";const u={class:"page"},m=`import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 3 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 3 },
    { id: 'table', x: 0, y: 3, w: 12, h: 5 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { revenue: 'Revenue', traffic: 'Traffic', table: 'Table (12 cols)' },
});`,f=s({__name:"grid",setup(y){const i={type:"grid",cols:12,rowHeight:40,gap:12,padding:8,items:[{id:"revenue",x:0,y:0,w:6,h:3},{id:"traffic",x:6,y:0,w:6,h:3},{id:"table",x:0,y:3,w:12,h:5}]},r={revenue:"Revenue",traffic:"Traffic",table:"Table (12 cols)"};return(g,e)=>(l(),c("div",u,[e[0]||(e[0]=t("h1",null,"Grid layout",-1)),e[1]||(e[1]=t("p",null,[o(" Widgets positioned on a 12-column grid via "),t("code",null,"x / y / w / h"),o(". Items are absolutely positioned inside a relative container; column width is derived from the measured container width, gap and padding. ")],-1)),a(d,{layout:i,labels:r}),a(n,{code:m})]))}}),b=p(f,[["__scopeId","data-v-95d764e1"]]);export{b as default};
