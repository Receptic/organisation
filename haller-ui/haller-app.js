/* Haller UI 1.1 · same browser component for the dashboard and standalone Haller apps. */
;(()=>{
 const html=document.documentElement
 const system=matchMedia('(prefers-color-scheme: light)')
 const key='haller.ui.theme.1'
 const options=['light','dark','auto']
 let mode='dark'
 const valid=value=>options.includes(value)
 function controls(scope=document){
  for(const button of scope.querySelectorAll('[data-haller-theme]')){
   const choice=button.dataset.hallerTheme
   const active=button.closest('.appearance-switch')?html.dataset.theme:mode
   button.setAttribute('aria-pressed',String(choice===active))
  }
 }
 function apply(choice,remember=false){
  mode=valid(choice)?choice:'dark'
  const light=mode==='light'||mode==='auto'&&system.matches
  html.dataset.theme=light?'light':'dark'
  html.dataset.appearance=mode
  const meta=document.querySelector('meta[name=theme-color]')
  if(meta)meta.content=light?'#f1f5f3':'#0e1314'
  if(remember)try{localStorage.setItem(key,mode)}catch{}
  controls()
 }
 function switcher(icon){
  return '<div class="appearance-switch" role="group" aria-label="Darstellung">'+
    [['light','Sun','Hell'],['dark','Moon','Dunkel']].map(([value,glyph,name])=>
     '<button type="button" data-haller-theme="'+value+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(value===html.dataset.theme)+'">'+icon(glyph,17)+'<span>'+name+'</span></button>').join('')+'</div>'
 }
 let stored
 try{stored=localStorage.getItem(key)}catch{}
 apply(valid(stored)?stored:'dark')
 system.addEventListener('change',()=>{if(mode==='auto')apply(mode)})
 window.HallerTheme=Object.freeze({apply,controls,switcher,current:()=>mode,valid})
})()

;(()=>{
 const api=window.HallerTheme
 if(!api)return
 const incoming=location.hash.match(/^#darstellung=(light|dark|auto)$/)
 if(incoming&&location.hostname==='127.0.0.1'){
  api.apply(incoming[1],true)
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
 }
 const icon=(name,size)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="'+size+'" height="'+size+'" aria-hidden="true">'+icons[name]+'</svg>'
 const icons={"Sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>", "Moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>"}
 function mount(){
  const slot=document.querySelector('[data-haller-switch]')
  if(!slot)return
  slot.innerHTML=api.switcher(icon)
  slot.addEventListener('click',event=>{
   const button=event.target.closest('button[data-haller-theme]')
   if(button)api.apply(button.dataset.hallerTheme,true)
  })
  api.controls(slot)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true})
 else mount()
 window.addEventListener('storage',e=>{
  if(e.key==='haller.ui.theme.1'&&api.valid(e.newValue))api.apply(e.newValue)
 })
})()
