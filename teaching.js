'use strict'
;(()=>{
 const $=selector=>document.querySelector(selector)
 const all=selector=>Array.from(document.querySelectorAll(selector))
 const query=$('#query')
 const filters=all('.material-filters button')
 const normalize=s=>s.normalize('NFKC').toLowerCase()
 const cards=all('.cut-grid article').map(node=>({
   node, text:normalize(node.querySelector('.picture-detail span').textContent+' '+node.querySelector('h3').textContent+' '+node.dataset.keywords)
 }))
 let group='all'
 function update(){
   const words=normalize(query.value).trim().split(/\s+/)
   let n=0
   for(const {node,text} of cards){
     const match=(group==='all'||node.dataset.type===group)&&words.every(word=>text.includes(word))
     node.hidden=!match
     if(match)n++
   }
   for(const btn of filters)btn.setAttribute('aria-pressed',String(btn.dataset.filter===group))
   $('#count').textContent=n+'点'
   $('#missing').hidden=n>0
 }
 $('.material-filters').hidden=false
 $('.lookup').hidden=false
 for(const button of filters)button.addEventListener('click',()=>{group=button.dataset.filter;update()})
 query.addEventListener('input',update)
 for(const link of all('.jump-group'))link.addEventListener('click',()=>{
   group=link.dataset.filter
   query.value=''
   update()
 })
 function reset(){query.value='';group='all';update()}
 $('#missing button').addEventListener('click',reset)
 $('.material-links a[href="#cutouts"]').addEventListener('click',reset)
 const dialog=$('#picture'), large=$('#original'), stage=$('.picture-stage'), save=$('#save'), enlarge=$('#enlarge')
 function zoom(on){
   stage.classList.toggle('enlarged',on)
   enlarge.setAttribute('aria-pressed',String(on))
   enlarge.textContent=on?'全体を表示':'さらに拡大'
   stage.scrollTo(on?(stage.scrollWidth-stage.clientWidth)/2:0,0)
 }
 if(dialog.showModal){
   for(const link of all('.sheet-preview,.cut-preview'))link.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
     e.preventDefault()
     const download=link.parentNode.querySelector('.save-image')
     $('#picture-title').textContent=link.dataset.label
     $('#dimensions').textContent=link.dataset.dim
     large.alt=link.querySelector('img')?.alt || link.dataset.label
     large.src=link.href
     save.download=download.download
     save.href=download.href
     dialog.showModal()
     zoom(false)
   })
   function toggle(){zoom(!stage.classList.contains('enlarged'))}
   enlarge.addEventListener('click',toggle)
   large.addEventListener('click',toggle)
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
   dialog.addEventListener('close',()=>large.removeAttribute('src'))
 }
 const copy=$('#copy-credit')
 copy.hidden=false
 let expire
 copy.addEventListener('click',async()=>{
   let ok=false
   try{await navigator.clipboard.writeText($('#credit').textContent);ok=true}
   catch{
     const selection=window.getSelection(), range=document.createRange()
     range.selectNodeContents($('#credit'))
     selection.removeAllRanges()
     selection.addRange(range)
     try{ok=document.execCommand('copy')}catch{}
   }
   $('#copied').textContent=ok?'コピーしました':'選択した出典をコピーしてください。'
   clearTimeout(expire)
   expire=setTimeout(()=>$('#copied').textContent='',3000)
 })
})()
