import{C as d}from"./CodeBlock-BwvOtldr.js";import{_ as s}from"./DemoCanvas.vue_vue_type_style_index_0_lang-mvRp4Gmg.js";import{d as n,o as c,c as l,a as t,b as o,e as a}from"./index-DgCkxhf4.js";import{_ as m}from"./computeLayout-BAq7PFBH.js";import"./renderer-CdajDCtS.js";const y={class:"page"},p=`import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 48,
  gap: 12,
  padding: 8,
  items: [
    {
      id: 'header',
      x: 0, y: 0, w: 12, h: 2,
      // A grid item can host its own layout; it is rendered recursively.
      layout: {
        type: 'flex',
        direction: 'row',
        gap: 12,
        align: 'stretch',
        items: [
          { id: 'a', grow: 1 },
          { id: 'b', grow: 1 },
          { id: 'c', grow: 1 },
        ],
      },
    },
    { id: 'sidebar', x: 0, y: 2, w: 3, h: 6 },
    { id: 'main', x: 3, y: 2, w: 9, h: 6 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: {
    a: 'KPI A', b: 'KPI B', c: 'KPI C',
    sidebar: 'Sidebar', main: 'Main (grid > flex)',
  },
});`,u=n({__name:"nested",setup(g){const i={type:"grid",cols:12,rowHeight:48,gap:12,padding:8,items:[{id:"header",x:0,y:0,w:12,h:2,layout:{type:"flex",direction:"row",gap:12,align:"stretch",items:[{id:"a",grow:1},{id:"b",grow:1},{id:"c",grow:1}]}},{id:"sidebar",x:0,y:2,w:3,h:6},{id:"main",x:3,y:2,w:9,h:6}]},r={a:"KPI A",b:"KPI B",c:"KPI C",sidebar:"Sidebar",main:"Main (grid > flex)"};return(w,e)=>(c(),l("div",y,[e[0]||(e[0]=t("h1",null,"Nested layout",-1)),e[1]||(e[1]=t("p",null,[o(" Any item can host its own "),t("code",null,"layout"),o(". Here a grid row contains a nested flex layout of three KPI cards. The renderer recurses automatically. ")],-1)),a(s,{layout:i,labels:r}),a(d,{code:p})]))}}),I=m(u,[["__scopeId","data-v-167c5c68"]]);export{I as default};
