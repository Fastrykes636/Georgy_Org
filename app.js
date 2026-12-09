(async function(){
 document.getElementById("year").textContent=new Date().getFullYear();
 const cfg=window.SUPABASE_URL&&window.SUPABASE_ANON_KEY&&window.supabase;
 if(!cfg)return;
 try{
  const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
  const {data:settings}=await db.from("site_content").select("value").eq("id","main").maybeSingle();
  if(settings?.value){
   const s=settings.value;
   if(s.name){document.getElementById("hero-name").innerHTML=s.name.replace(" Александр"," <em>Александр</em>").replace(" Александрович","<br>Александрович");document.getElementById("about-name").textContent=s.name;}
   if(s.intro){document.getElementById("hero-intro").textContent=s.intro;document.getElementById("about-text").textContent=s.about||s.intro;}
  }
  const {data:extra}=await db.from("site_awards").select("*").order("created_at",{ascending:false});
  if(extra?.length){
   const grid=document.getElementById("award-grid");
   extra.forEach(a=>{const el=document.createElement("article");el.className="award-card";const preview=document.createElement("div");preview.className="award-preview";preview.innerHTML='<div class="certificate-icon">✧</div><span>ДОБАВЛЕНО</span>';const info=document.createElement("div");info.className="award-info";const small=document.createElement("small");small.textContent="ДОПОЛНИТЕЛЬНЫЙ МАТЕРИАЛ";const h=document.createElement("h3");h.textContent=a.title;const p=document.createElement("p");p.textContent=a.description||"";const link=document.createElement("a");link.href=a.file_url;link.target="_blank";link.rel="noopener";link.textContent="Открыть документ ↗";info.append(small,h,p,link);el.append(preview,info);grid.append(el);});
  }
 }catch(e){console.warn("Не удалось загрузить обновления сайта",e);}
})();