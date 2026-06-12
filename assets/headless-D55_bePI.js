import{d,g as i,h as a,o as u,c as p,f as y,a as t,t as r,w as m,i as v,e as h}from"./index-DgCkxhf4.js";import{c as f,_ as g}from"./computeLayout-BAq7PFBH.js";import{C as w}from"./CodeBlock-BwvOtldr.js";const x={class:"page"},_={class:"controls"},S={class:"output"},C=`import { computeLayout, createLayoutController } from '@bndynet/layout';

// 1) Pure, one-shot computation (SSR-safe).
const { containerStyle, itemStyles, rects } = computeLayout(layout, { width: 800 });

// 2) Live container: wires up ResizeObserver and recomputes on resize.
const controller = createLayoutController(el, layout, {
  onChange: (result) => {
    // re-render with result.containerStyle / result.itemStyles
  },
});

controller.getContainerProps();        // { style }
controller.getItemProps('revenue');    // { style }
controller.update(nextLayout);
controller.setContext({ breakpoint: 'sm' });
controller.destroy();`,L=d({__name:"headless",setup(b){const s={type:"grid",cols:12,rowHeight:40,gap:12,padding:8,items:[{id:"revenue",x:0,y:0,w:6,h:4},{id:"traffic",x:6,y:0,w:6,h:4}]},o=i(800),n=a(()=>f(s,{width:o.value})),l=a(()=>JSON.stringify(n.value,null,2));return(k,e)=>(u(),p("div",x,[e[1]||(e[1]=y("<h1 data-v-e2499582>Headless usage</h1><p data-v-e2499582> The engines are pure functions. <code data-v-e2499582>computeLayout(layout, context)</code> returns <code data-v-e2499582>containerStyle</code>, <code data-v-e2499582>itemStyles</code> and pixel <code data-v-e2499582>rects</code> that you can apply with any framework or vanilla DOM. For live containers, <code data-v-e2499582>createLayoutController(el, layout)</code> wires up <code data-v-e2499582>ResizeObserver</code> and exposes <code data-v-e2499582>getContainerProps()</code> / <code data-v-e2499582>getItemProps(id)</code>. </p>",2)),t("div",_,[t("label",null,"width: "+r(o.value)+"px",1),m(t("input",{type:"range",min:"320",max:"1280",step:"10","onUpdate:modelValue":e[0]||(e[0]=c=>o.value=c)},null,512),[[v,o.value,void 0,{number:!0}]])]),h(w,{code:C}),e[2]||(e[2]=t("h2",null,"computeLayout output",-1)),t("pre",S,r(l.value),1)]))}}),O=g(L,[["__scopeId","data-v-e2499582"]]);export{O as default};
