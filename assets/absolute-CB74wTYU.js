import{C as c}from"./CodeBlock-BwvOtldr.js";import{_ as s}from"./DemoCanvas.vue_vue_type_style_index_0_lang-mvRp4Gmg.js";import{d as l,o as i,c as d,a as t,b as o,e as r}from"./index-DgCkxhf4.js";import{_ as p}from"./computeLayout-BAq7PFBH.js";import"./renderer-CdajDCtS.js";const u={class:"page"},m=`import { mountLayout, type AbsoluteLayout } from '@bndynet/layout';

const layout: AbsoluteLayout = {
  type: 'absolute',
  coordinate: 'px', // 'px' | 'percent'
  items: [
    { id: 'tl', x: 16, y: 16, w: 160, h: 80, anchor: 'top-left' },
    { id: 'center', x: '50%', y: '50%', w: 160, h: 90, anchor: 'center', z: 2 },
    { id: 'br', x: 16, y: 16, w: 140, h: 70, anchor: 'bottom-right' },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { tl: 'top-left', center: 'center (50%, 50%)', br: 'bottom-right' },
});`,h=l({__name:"absolute",setup(y){const n={type:"absolute",coordinate:"px",items:[{id:"tl",x:16,y:16,w:160,h:80,anchor:"top-left"},{id:"center",x:"50%",y:"50%",w:160,h:90,anchor:"center",z:2},{id:"br",x:16,y:16,w:140,h:70,anchor:"bottom-right"}]},a={tl:"top-left",center:"center (50%, 50%)",br:"bottom-right"};return(b,e)=>(i(),d("div",u,[e[0]||(e[0]=t("h1",null,"Absolute layout",-1)),e[1]||(e[1]=t("p",null,[o(" Free canvas / overlay positioning with "),t("code",null,"x / y / w / h / z"),o(" and "),t("code",null,"anchor"),o(". The center card uses percentage coordinates with a "),t("code",null,"translate(-50%, -50%)"),o(" anchor; the bottom-right card is offset from "),t("code",null,"right / bottom"),o(". ")],-1)),r(s,{layout:n,labels:a,height:360}),r(c,{code:m})]))}}),B=p(h,[["__scopeId","data-v-3987928d"]]);export{B as default};
