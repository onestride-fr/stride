function strideJourneyPage(rows,delta=0,focusIndex=-1){
 const pager=rows.nextElementSibling;
 if(!pager?.classList.contains('ux266-pager')||!rows.getClientRects().length)return;
 const items=Array.from(rows.children),count=items.length;
 const dialog=rows.closest('dialog'),root=dialog||rows.closest('.ux266-journey');
 const scroller=dialog||app,style=getComputedStyle(scroller);
 const clearance=(parseFloat(style.paddingBottom)||0)+(parseFloat(style.borderBottomWidth)||0);
 const edge=Math.min(innerHeight,scroller.getBoundingClientRect().bottom,dialog?innerHeight:(document.querySelector('body > nav')?.getBoundingClientRect().top||innerHeight))-clearance-2;
 const fit=(first,last,controls)=>{for(let i=0;i<count;i++)items[i].classList.toggle('ux266-offpage',i<first||i>=last);
  const end=(controls?pager:rows).getBoundingClientRect().bottom;
  return end<=edge+0.5;
 };
 const pages=[];
 pager.hidden=true;
 if(fit(0,count,false)){pages.push([0,count]);}
 else{
  pager.hidden=false;
  for(let first=0;first<count;){
   let last=first+1;
   while(last<count&&fit(first,last+1,true))last++;
   pages.push([first,last]);first=last;
  }
 }
 const anchor=focusIndex>=0?focusIndex:Number(rows.dataset.uxAnchor||0);
 const page=Math.max(0,pages.findIndex(([first,last])=>anchor>=first&&anchor<last));
 const current=Math.max(0,Math.min(pages.length-1,page+delta));
 const [first,last]=pages[current]||[0,count];
 rows.dataset.uxAnchor=first;rows.dataset.uxPage=current;
 pager.hidden=pages.length<=1;
 const fits=fit(first,last,!pager.hidden);
 rows.toggleAttribute('data-ux-density-overflow',!fits);
 const prev=pager.querySelector('[data-ux-prev]'),next=pager.querySelector('[data-ux-next]');
 prev.onclick=()=>strideJourneyPage(rows,-1);next.onclick=()=>strideJourneyPage(rows,1);
 prev.disabled=current===0;next.disabled=current===pages.length-1;
 pager.querySelector('output').textContent=(current+1)+' / '+pages.length;
}
