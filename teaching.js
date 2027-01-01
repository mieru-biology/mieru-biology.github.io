'use strict'
;(()=>{
 const $=selector=>document.querySelector(selector)
 const all=selector=>Array.from(document.querySelectorAll(selector))
 const query=$('#query')
 const filters=all('.material-filters button')
 const normalize=s=>s.normalize('NFKC').toLowerCase()
 const cards=all('#cut-grid article').map(node=>({
   node, text:normalize(node.querySelector('.picture-detail span').textContent+' '+node.querySelector('h3').textContent+' '+node.dataset.keywords)
 }))
 let group='all',page=0
 const pager=$('.cut-pages'),pageSize=10
 function update(nextPage=0){
   const words=normalize(query.value).trim().split(/\s+/)
   const matches=cards.filter(({node,text})=>
     (group==='all'||node.dataset.type===group)&&words.every(word=>text.includes(word)))
   const n=matches.length
   const pages=Math.max(1,Math.ceil(n/pageSize))
   page=Math.max(0,Math.min(nextPage,pages-1))
   const start=page*pageSize, end=Math.min(start+pageSize,n)
   const visible=new Set(matches.slice(start,end))
   for(const card of cards)card.node.hidden=!visible.has(card)
   for(const btn of filters)btn.setAttribute('aria-pressed',String(btn.dataset.filter===group))
   $('#count').textContent=pages>1?(start+1)+'〜'+end+' / '+n+'点':n+'点'
   $('#missing').hidden=n>0
   pager.hidden=pages===1
   $('#page-count').textContent=(page+1)+' / '+pages
   pager.querySelector('[data-step="-1"]').disabled=page===0
   pager.querySelector('[data-step="1"]').disabled=page===pages-1
 }
 $('.material-filters').hidden=false
 $('.lookup').hidden=false
 for(const button of filters)button.addEventListener('click',()=>{group=button.dataset.filter;update()})
 query.addEventListener('input',()=>update())
 function reset(filter='all'){query.value='';group=filter;update()}
 $('#missing button').addEventListener('click',()=>{reset();query.focus()})
 for(const button of pager.querySelectorAll('button'))button.addEventListener('click',()=>{
   update(page+Number(button.dataset.step))
   $('#cut-title').focus({preventScroll:true})
   $('#cutouts').scrollIntoView({block:'start'})
 })
 update()

 // Keep ordinary fragment links usable on entry, on Back, and without scripts.
 const sections=all('main > section')
 const categories=all('.material-links a,.guide-link')
 function selectSection(hash){
   const target=document.getElementById(hash.slice(1))
   const selected=target?.closest('main > section')||$('#images')
   for(const section of sections){
     if(section!==selected&&!section.hidden){
       for(const movie of section.querySelectorAll('video'))if(!movie.paused)movie.pause()
     }
     section.hidden=section!==selected
   }
   for(const link of categories){
     if(selected.contains(document.getElementById(link.hash.slice(1))))link.setAttribute('aria-current','location')
     else link.removeAttribute('aria-current')
   }
   const details=target?.closest('details')
   if(details)details.open=true
 }
 for(const link of [...categories,...all('.jump-group')]){
   link.addEventListener('click',event=>{
     if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
     if(link.hash==='#cutouts')reset(link.dataset.filter)
     selectSection(link.hash)
   })
 }
 window.addEventListener('hashchange',()=>{
   selectSection(location.hash)
   // The old fragment may have been hidden while the browser navigated.
   const target=document.getElementById(location.hash.slice(1))
   if(target&&target.closest('main > section'))target.scrollIntoView({block:'start'})
 })
 selectSection(location.hash)
 document.querySelector('main').classList.add('by-category')
 const dialog=$('#picture'), large=$('#original'), stage=$('.picture-stage'), save=$('#save'), enlarge=$('#enlarge')
 function zoom(on){
   stage.classList.toggle('enlarged',on)
   enlarge.setAttribute('aria-pressed',String(on))
   enlarge.textContent=on?'全体を表示':'さらに拡大'
   stage.scrollTo(on?(stage.scrollWidth-stage.clientWidth)/2:0,0)
 }
 const pictureNotice=$('#picture-notice')
 let previewSource=null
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
     previewSource=download.hasAttribute('data-source')?download:null
     pictureNotice.replaceChildren()
     dialog.showModal()
     zoom(false)
   })
   function toggle(){zoom(!stage.classList.contains('enlarged'))}
   enlarge.addEventListener('click',toggle)
   large.addEventListener('click',toggle)
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
   dialog.addEventListener('close',()=>large.removeAttribute('src'))
 }
 function wireCredit(copy,credit,status){
  copy.hidden=false
  let expire
  copy.addEventListener('click',async()=>{
    let ok=false
    try{await navigator.clipboard.writeText(credit.textContent);ok=true}
    catch{
      const selection=window.getSelection(), range=document.createRange()
      range.selectNodeContents(credit)
      selection.removeAllRanges()
      selection.addRange(range)
      try{ok=document.execCommand('copy')}catch{}
    }
    status.textContent=ok?'コピーしました':'選択した出典をコピーしてください。'
    clearTimeout(expire)
    expire=setTimeout(()=>status.textContent='',3000)
  })
 }
 wireCredit($('#copy-credit'),$('#credit'),$('#copied'))
 wireCredit($('#copy-dna-credit'),$('#dna-credit'),$('#dna-copied'))
 wireCredit($('#copy-dev-credit'),$('#dev-credit'),$('#dev-copied'))

 // Each small ZIP works independently. For the full set, use its local records
 // and the original central directory to restore the exact published archive.
 async function readFile(url,expected,version=expected){
   // A new ZIP directory can have the same length but different offsets.
   const resource=new URL(url,document.baseURI)
   resource.searchParams.set('v',version)
   const res=await fetch(resource)
   if(!res.ok)throw new Error('Download failed')
   const data=await res.blob()
   if(data.size!==Number(expected))throw new Error('Incomplete file')
   return data
 }
 if(window.fetch && window.URL && URL.createObjectURL && 'download' in document.createElement('a')){
   // Original files live with the teaching materials in the public repository.
   // Keep the local PNG as a fallback on networks that restrict GitHub access.
   const sourceBase='https://raw.githubusercontent.com/mieru-biology/mieru-biology.github.io/main/_downloads/teaching/'

   async function original(e,source,notice){
     if(!source||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
     e.preventDefault()
     if(notice.querySelector('[aria-busy="true"]'))return
     const {filename,chunks,size}=source.dataset
     const base=sourceBase+source.dataset.source
     const urls=Array.from({length:Number(chunks)},(_,i)=>base+'.part'+String(i).padStart(2,'0'))
     const pending=document.createElement('span')
     pending.setAttribute('aria-busy','true')
     pending.textContent='原寸のPNGを準備しています…'
     const backup=document.createElement('a')
     backup.href=source.href
     backup.download=source.download
     backup.textContent='表示用PNGを保存'
     notice.replaceChildren(pending,' ',backup)
     try{
       const pieces=await Promise.all(urls.map(url=>readFile(url,Number(size)/urls.length)))
       const file=new Blob(pieces,{type:'image/png'})
       const a=document.createElement('a')
       a.href=URL.createObjectURL(file)
       a.download=filename
       a.textContent='保存が始まらない場合はこちら'
       if(notice.contains(pending))notice.replaceChildren(a)
       else document.body.append(a)
       a.click()
       if(a.parentNode===document.body)a.remove()
       setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},120000)
     }catch{
       pending.textContent='原寸のPNGを取得できませんでした。もう一度試すか、表示用の画像を保存してください。'
     }finally{
       pending.removeAttribute('aria-busy')
     }
   }
   for(const a of all('.save-image[data-source]')){
     a.querySelector('span').textContent='原寸PNGを保存'
     a.querySelector('small').textContent=(Number(a.dataset.size)/1000000).toFixed(1)+' MB'
     a.addEventListener('click',e=>original(e,a,a.closest('article').querySelector('.image-notice')))
   }
   save.addEventListener('click',e=>original(e,previewSource,pictureNotice))
   for(const button of all('button[data-parts]')){
     button.hidden=false
     button.addEventListener('click',async()=>{
       const card=button.closest('article')
       const status=card.querySelector('.dev-status')
       const buttons=card.querySelectorAll('button[data-parts]')
       const group=document.getElementById(button.dataset.parts)
       const links=Array.from(group.querySelectorAll('a[data-body]'))
       const title=button.querySelector('span').textContent
       const parts=[]
       buttons.forEach(b=>b.disabled=true)
       try{
         for(const link of links){
           status.textContent=title+' を準備中（'+(parts.length+1)+' / '+links.length+'）'
           const file=await readFile(link.href,link.dataset.size)
           parts.push(file.slice(0,Number(link.dataset.body)))
         }
         parts.push(await readFile(button.dataset.index,button.dataset.indexSize,button.dataset.bytes))
         const archive=new Blob(parts,{type:'application/zip'})
         if(archive.size!==Number(button.dataset.bytes))throw new Error('Invalid size')
         const url=URL.createObjectURL(archive)
         const link=document.createElement('a')
         link.href=url
         link.download=button.dataset.download
         link.textContent='保存が始まらない場合はこちら'
         status.textContent='ダウンロードを開始しました。'
         status.append(link)
         link.click()
         setTimeout(()=>{
           URL.revokeObjectURL(url)
           if(status.contains(link))status.textContent=''
         },120000)
       }catch{
         status.textContent='一括保存できませんでした。もう一度試すか、下の小分けZIPをお使いください。'
         card.querySelector('.dev-parts').open=true
       }finally{
         buttons.forEach(b=>b.disabled=false)
       }
     })
   }
 }
})()
