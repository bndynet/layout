import{d as p,g as m,h as u,o as c,c as v,a as e,b as s,w as y,i as h,t as i,e as r,n as f}from"./index-DgCkxhf4.js";import{r as b,_ as x}from"./computeLayout-BAq7PFBH.js";import{C as g}from"./CodeBlock-BwvOtldr.js";import{_ as w}from"./DemoCanvas.vue_vue_type_style_index_0_lang-mvRp4Gmg.js";import"./renderer-CdajDCtS.js";const _={class:"page"},k={class:"controls"},B={class:"badge"},T=`import { mountLayout, type GridLayout } from '@bndynet/layout';

const layout: GridLayout = {
  type: 'grid',
  cols: 12,
  rowHeight: 40,
  gap: 12,
  padding: 8,
  items: [
    { id: 'revenue', x: 0, y: 0, w: 6, h: 4 },
    { id: 'traffic', x: 6, y: 0, w: 6, h: 4 },
    { id: 'table', x: 0, y: 4, w: 12, h: 8 },
  ],
  responsive: {
    breakpoints: { lg: 1200, md: 900, sm: 600, xs: 0 },
    layouts: {
      // Below 600px: items are merged by id onto the base layout.
      sm: {
        cols: 4,
        items: [
          { id: 'revenue', x: 0, y: 0, w: 4, h: 4 },
          { id: 'traffic', x: 0, y: 4, w: 4, h: 4 },
          { id: 'table', x: 0, y: 8, w: 4, h: 8 },
        ],
      },
    },
  },
};

// The container is measured via ResizeObserver; the active breakpoint
// is resolved automatically as the element resizes.
mountLayout(document.getElementById('app')!, { layout });`,z=p({__name:"responsive",setup(L){const a={type:"grid",cols:12,rowHeight:40,gap:12,padding:8,items:[{id:"revenue",x:0,y:0,w:6,h:4},{id:"traffic",x:6,y:0,w:6,h:4},{id:"table",x:0,y:4,w:12,h:8}],responsive:{breakpoints:{lg:1200,md:900,sm:600,xs:0},layouts:{sm:{cols:4,items:[{id:"revenue",x:0,y:0,w:4,h:4},{id:"traffic",x:0,y:4,w:4,h:4},{id:"table",x:0,y:8,w:4,h:8}]}}}},o=m(1e3),n=u(()=>b(o.value,a.responsive.breakpoints)),l={revenue:"Revenue",traffic:"Traffic",table:"Table"};return(R,t)=>(c(),v("div",_,[t[1]||(t[1]=e("h1",null,"Responsive layout",-1)),t[2]||(t[2]=e("p",null,[s(" Drag the slider to resize the canvas. The library measures the container via "),e("code",null,"ResizeObserver"),s(", resolves the active breakpoint, and merges the matching override by item "),e("code",null,"id"),s(". Below "),e("code",null,"600px"),s(" the "),e("code",null,"sm"),s(" override stacks the widgets into 4 columns. ")],-1)),e("div",k,[y(e("input",{type:"range",min:"320",max:"1280",step:"10","onUpdate:modelValue":t[0]||(t[0]=d=>o.value=d)},null,512),[[h,o.value,void 0,{number:!0}]]),e("span",B,[s(i(o.value)+"px · breakpoint: ",1),e("strong",null,i(n.value),1)])]),e("div",{class:"frame",style:f({width:o.value+"px"})},[r(w,{layout:a,labels:l})],4),r(g,{code:T})]))}}),G=x(z,[["__scopeId","data-v-ef430a51"]]);export{G as default};
