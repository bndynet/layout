import{d,r as u,o as p,c,a as o,b as a,w as i,v as r,f as m,e as s}from"./index-DgCkxhf4.js";import{C as w}from"./CodeBlock-BwvOtldr.js";import{_ as g}from"./DemoCanvas.vue_vue_type_style_index_0_lang-mvRp4Gmg.js";import{_ as b}from"./computeLayout-BAq7PFBH.js";import"./renderer-CdajDCtS.js";const f={class:"page"},v={class:"controls"},y=`import { mountLayout, type FlexLayout } from '@bndynet/layout';

const layout: FlexLayout = {
  type: 'flex',
  direction: 'row',     // 'row' | 'column'
  wrap: true,
  align: 'stretch',     // start | center | end | stretch
  justify: 'between',   // start | center | end | between | around
  gap: 12,
  padding: 8,
  items: [
    { id: 'a', grow: 1, basis: 140 },
    { id: 'b', grow: 2, basis: 140 },
    { id: 'c', grow: 1, basis: 140 },
  ],
};

mountLayout(document.getElementById('app')!, {
  layout,
  content: { a: 'grow 1', b: 'grow 2', c: 'grow 1' },
});`,x=d({__name:"flex",setup(V){const e=u({type:"flex",direction:"row",wrap:!0,align:"stretch",justify:"between",gap:12,padding:8,items:[{id:"a",grow:1,basis:140},{id:"b",grow:2,basis:140},{id:"c",grow:1,basis:140}]}),l={a:"grow 1",b:"grow 2",c:"grow 1"};return(j,t)=>(p(),c("div",f,[t[6]||(t[6]=o("h1",null,"Flex layout",-1)),t[7]||(t[7]=o("p",null,[a(" Horizontal / vertical region composition with "),o("code",null,"direction / grow / shrink / basis / order"),a(". Toggle direction below to see the same items reflow. ")],-1)),o("div",v,[o("label",null,[t[3]||(t[3]=a(" direction: ",-1)),i(o("select",{"onUpdate:modelValue":t[0]||(t[0]=n=>e.direction=n)},t[2]||(t[2]=[o("option",{value:"row"},"row",-1),o("option",{value:"column"},"column",-1)]),512),[[r,e.direction]])]),o("label",null,[t[5]||(t[5]=a(" justify: ",-1)),i(o("select",{"onUpdate:modelValue":t[1]||(t[1]=n=>e.justify=n)},t[4]||(t[4]=[m('<option value="start" data-v-a5257cd9>start</option><option value="center" data-v-a5257cd9>center</option><option value="end" data-v-a5257cd9>end</option><option value="between" data-v-a5257cd9>between</option><option value="around" data-v-a5257cd9>around</option>',5)]),512),[[r,e.justify]])])]),s(g,{layout:e,labels:l,height:e.direction==="column"?360:void 0},null,8,["layout","height"]),s(w,{code:y})]))}}),C=b(x,[["__scopeId","data-v-a5257cd9"]]);export{C as default};
