(function(){
const configured=window.SUPABASE_URL&&window.SUPABASE_ANON_KEY&&window.supabase;
const warning=document.getElementById("setup-warning"),login=document.getElementById("login"),dash=document.getElementById("dashboard");
if(!configured)return;
warning.classList.add("hidden");login.classList.remove("hidden");
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id);
function msg(id,text,error=false){$(id).textContent=text;$(id).className="status"+(error?" error":"");}
async function refresh(){
 const {data:{session}}=await db.auth.getSession();
 if(!session){dash.classList.add("hidden");login.classList.remove("hidden");return;}
 login.classList.add("hidden");dash.classList.remove("hidden");
 const {data}=await db.from("site_content").select("value").eq("id","main").maybeSingle();
 const s=data?.value||{};
 $("name").value=s.name||"Еговцев Александр Александрович";
 $("intro").value=s.intro||"Передача профессионального опыта, развитие практических навыков и подготовка квалифицированных специалистов в области токарной обработки.";
 $("about").value=s.about||"Моя задача — помочь студентам освоить современные технологии обработки деталей, сформировать профессиональные компетенции и уверенно применять знания на практике.";
 loadAwards();
}
async function loadAwards(){
 const {data,error}=await db.from("site_awards").select("*").order("created_at",{ascending:false});
 const list=$("award-list");list.innerHTML="";
 if(error){list.textContent="Не удалось загрузить документы: "+error.message;return;}
 if(!data?.length){list.textContent="Пока нет документов, добавленных через панель.";return;}
 data.forEach(a=>{const row=document.createElement("div");row.className="award-row";const title=document.createElement("span");title.textContent=a.title;const del=document.createElement("button");del.className="admin-btn danger";del.textContent="Удалить";del.onclick=async()=>{if(!confirm("Удалить документ «"+a.title+"»?"))return;const path=a.storage_path;const r=await db.from("site_awards").delete().eq("id",a.id);if(!r.error&&path)await db.storage.from("portfolio-files").remove([path]);loadAwards();};row.append(title,del);list.append(row);});
}
$("login-btn").onclick=async()=>{msg("login-status","Выполняется вход...");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error)msg("login-status",error.message,true);else refresh();};
$("logout-btn").onclick=async()=>{await db.auth.signOut();refresh();};
$("save-content").onclick=async()=>{const value={name:$("name").value.trim(),intro:$("intro").value.trim(),about:$("about").value.trim()};const {error}=await db.from("site_content").upsert({id:"main",value});msg("save-status",error?error.message:"Изменения сохранены.",!!error);};
$("add-award").onclick=async()=>{
 const file=$("award-file").files[0],title=$("award-title").value.trim();
 if(!file||!title){msg("award-status","Укажите название и выберите файл.",true);return;}
 msg("award-status","Загрузка файла...");
 const safe=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,"-");
 const path=Date.now()+"-"+safe;
 const up=await db.storage.from("portfolio-files").upload(path,file,{upsert:false});
 if(up.error){msg("award-status",up.error.message,true);return;}
 const {data:{publicUrl}}=db.storage.from("portfolio-files").getPublicUrl(path);
 const ins=await db.from("site_awards").insert({title,description:$("award-description").value.trim(),file_url:publicUrl,storage_path:path});
 if(ins.error){await db.storage.from("portfolio-files").remove([path]);msg("award-status",ins.error.message,true);return;}
 $("award-title").value="";$("award-description").value="";$("award-file").value="";
 msg("award-status","Документ добавлен на сайт.");loadAwards();
};
db.auth.onAuthStateChange(()=>refresh());refresh();
})();