var KEY="avdm_dash_v1",FEE=650,PAYLINK="";   /* FEE = default consultation fee (edit). PAYLINK = your PayFast/Ozow link. */
var S=[{id:"alice",n:"Alice van der Merwe",s:"Alice",c:"#1d3557"},{id:"dewet",n:"Dewet Greeff",s:"Dewet",c:"#b8924f"},{id:"chantel",n:"Chantel Durrheim",s:"Chantel",c:"#2f8f6b"}];
var M={"Property transfer":"chantel","Divorce / family law":"dewet","Maintenance or custody":"dewet","Criminal matter":"dewet","Road Accident Fund claim":"alice","Wills and estates":"alice","Debt collection":"alice","Business / employment":"alice","Other":"alice"};
var T=["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"],ST=["Pending","Confirmed","Completed","Cancelled","No-show"];
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var iso=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
var addDays=function(s,n){var d=new Date(s+"T00:00");d.setDate(d.getDate()+n);return iso(d)};
var nice=function(s){return new Date(s+"T00:00").toLocaleDateString("en-ZA",{weekday:"short",day:"numeric",month:"short"})};
var R=function(n){return"R"+Number(n||0).toLocaleString("en-ZA")};
var sf=function(id){return S.filter(function(x){return x.id===id})[0]||S[0]};
var tab=window.TAB||"overview",day=iso(new Date()),D=load();
function seed(){var L=[["Thandi Mokoena","082 555 0101","Property transfer",0,"09:00","In person","Confirmed",650],["Pieter Botha","083 555 0102","Divorce / family law",0,"11:00","Video call","Pending",0],["Lerato Dlamini","071 555 0103","Road Accident Fund claim",1,"10:00","Phone call","Pending",300],["Sipho Nkosi","072 555 0104","Criminal matter",1,"14:00","In person","Confirmed",650],["Anri Joubert","073 555 0105","Wills and estates",-3,"15:00","In person","Completed",650],["Zanele Khumalo","074 555 0106","Debt collection",2,"09:00","Phone call","Confirmed",0],["Marius Venter","076 555 0107","Property transfer",-1,"13:00","In person","Completed",200]],t=iso(new Date());
return L.map(function(x,i){return{id:Date.now()+i,name:x[0],phone:x[1],email:"",matter:x[2],date:addDays(t,x[3]),time:x[4],mode:x[5],staff:M[x[2]],status:x[6],fee:FEE,paid:x[7],notes:""}})}
function load(){try{var l=JSON.parse(localStorage.getItem(KEY));if(l)return l}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}render()}
var live=function(b){return b.status!=="Cancelled"&&b.status!=="No-show"},bal=function(b){return Math.max(0,b.fee-b.paid)};
var ps=function(b){return b.paid>=b.fee&&b.fee>0?"Paid":b.paid>0?"Part-paid":"Unpaid"};
var clash=function(b){return D.some(function(o){return o.id!==b.id&&live(o)&&live(b)&&o.staff===b.staff&&o.date===b.date&&o.time===b.time})};
var pill=function(c,t){return'<span class="pill '+c+'">'+t+"</span>"};
function wl(b,k){var p=String(b.phone).replace(/\D/g,"");if(p[0]==="0")p="27"+p.slice(1);var w=sf(b.staff).s,d=nice(b.date)+" at "+b.time,m={
confirm:"Hi "+b.name+", your consultation with "+w+" is confirmed for "+d+" ("+b.mode+"). Alice Van der Merwe Attorneys.",
remind:"Hi "+b.name+", a reminder of your consultation with "+w+" on "+d+" ("+b.mode+"). Please reply if you need to reschedule.",
pay:"Hi "+b.name+", your consultation fee of "+R(bal(b)||b.fee)+" is due."+(PAYLINK?" Pay securely here: "+PAYLINK:" Please reply and we will send you the payment details.")+" Thank you, Alice Van der Merwe Attorneys."}[k];
return"https://wa.me/"+p+"?text="+encodeURIComponent(m)}
var tile=function(v,l){return'<div class="tile"><b>'+v+"</b><span>"+l+"</span></div>"};
function vOver(){var t=iso(new Date()),m=t.slice(0,7),a=D.filter(live),sum=function(L,f){return L.reduce(function(x,b){return x+f(b)},0)};
var at=[];a.forEach(function(b){
if(b.status==="Pending"&&b.date>=t&&b.date<=addDays(t,3))at.push([b,"Not yet confirmed","confirm","Confirm"]);
if(bal(b)>0&&b.date>=t&&b.date<=addDays(t,2))at.push([b,"Fee due before consultation: "+R(bal(b)),"pay","Request payment"]);
if(b.status==="Completed"&&bal(b)>0)at.push([b,"Completed, "+R(bal(b))+" outstanding","pay","Request payment"]);
if(clash(b))at.push([b,"Double-booked with "+sf(b.staff).s+" at "+b.time,"","Fix"])});
var rev=S.map(function(s){return sum(D.filter(function(b){return b.staff===s.id&&b.date.slice(0,7)===m}),function(b){return b.paid})}),mx=Math.max.apply(null,rev.concat([1]));
return'<div class="tiles">'+tile(a.filter(function(b){return b.date===t}).length,"Consultations today")+tile(a.filter(function(b){return b.status==="Pending"}).length,"Awaiting confirmation")+tile(R(sum(a,bal)),"Outstanding fees")+tile(R(sum(D.filter(function(b){return b.date.slice(0,7)===m}),function(b){return b.paid})),"Collected this month")+"</div>"
+'<div class="cols"><div class="box"><h2>Needs attention'+(at.length?" ("+at.length+")":"")+"</h2>"+(at.length?at.map(function(x){var b=x[0];return'<div class="att"><span class="dot" style="background:'+sf(b.staff).c+'"></span><div><b>'+esc(b.name)+"</b> · "+esc(b.matter)+"<small>"+x[1]+" · "+nice(b.date)+" "+b.time+"</small></div>"+(x[2]?'<button class="btn wa sm" data-wa="'+b.id+"|"+x[2]+'">'+x[3]+"</button>":"")+'<button class="btn g sm" data-open="'+b.id+'">Open</button></div>'}).join(""):'<div class="empty">All clear. Nothing needs attention.</div>')+"</div>"
+'<div class="box"><h2>Collected this month, by attorney</h2>'+S.map(function(s,i){return"<div><span class=\"dot\" style=\"background:"+s.c+'"></span> '+s.n+" <b style=\"float:right\">"+R(rev[i])+'</b><div class="bar"><i style="width:'+Math.round(rev[i]/mx*100)+"%;background:"+s.c+'"></i></div></div>'}).join("")+"</div></div>"
+'<div class="box" style="margin-top:1rem"><h2>Today · '+nice(t)+"</h2>"+S.map(function(s){var L=a.filter(function(b){return b.date===t&&b.staff===s.id}).sort(function(x,y){return x.time.localeCompare(y.time)});return'<div style="margin:.4rem 0"><span class="dot" style="background:'+s.c+'"></span> <b>'+s.s+"</b>"+(L.length?L.map(function(b){return' <button class="chip" style="border-left-color:'+s.c+'" data-open="'+b.id+'">'+b.time+" · "+esc(b.name)+"<small>"+esc(b.matter)+" · "+b.mode+"</small></button>"}).join(""):'<span class="empty"> free all day</span>')+"</div>"}).join("")+"</div>"}
function vCal(){var L=D.filter(function(b){return b.date===day&&live(b)});
return'<div class="nav"><h2>'+nice(day)+'</h2><button class="btn g sm" data-day="-1">‹ Prev</button><button class="btn g sm" data-day="0">Today</button><button class="btn g sm" data-day="1">Next ›</button></div><div class="cal"><div class="h"></div>'+S.map(function(s){return'<div class="h" style="border-bottom:3px solid '+s.c+'">'+s.n+"</div>"}).join("")
+T.map(function(t){return'<div class="t">'+t+"</div>"+S.map(function(s){var c=L.filter(function(b){return b.staff===s.id&&b.time===t});return c.length?"<div>"+c.map(function(b){return'<button class="chip" style="border-left-color:'+s.c+'" data-open="'+b.id+'"><b>'+esc(b.name)+"</b> "+pill("s-"+b.status,b.status)+"<small>"+esc(b.matter)+"</small></button>"}).join("")+"</div>":'<button class="e" data-add="'+s.id+"|"+t+'">+</button>'}).join("")}).join("")+"</div>"}
var fq="",ffs="",ffst="";
function rows(){var q=fq.toLowerCase(),L=D.filter(function(b){return(!ffs||b.staff===ffs)&&(!ffst||b.status===ffst)&&(!q||(b.name+b.phone+b.matter).toLowerCase().indexOf(q)>=0)}).sort(function(a,b){return(a.date+a.time).localeCompare(b.date+b.time)});
return L.length?L.map(function(b){var s=sf(b.staff);return'<div class="row" data-open="'+b.id+'"><div><b>'+nice(b.date)+"</b><small>"+b.time+"</small></div><div><b>"+esc(b.name)+"</b><small>"+esc(b.matter)+" · "+b.mode+'</small></div><div><span class="dot" style="background:'+s.c+'"></span> '+s.s+"<small>"+esc(b.phone)+"</small></div><div>"+pill("s-"+b.status,b.status)+"</div><div>"+pill("p-"+ps(b),ps(b)+(bal(b)?" · "+R(bal(b)):""))+"</div></div>"}).join(""):'<div class="empty">No bookings match.</div>'}
function vList(){return'<div class="filters"><input id="fq" type="search" placeholder="Search name, phone, matter…" value="'+esc(fq)+'"><select id="ffs"><option value="">All attorneys</option>'+S.map(function(s){return'<option value="'+s.id+'"'+(ffs===s.id?" selected":"")+">"+s.n+"</option>"}).join("")+'</select><select id="ffst"><option value="">All statuses</option>'+ST.map(function(s){return"<option"+(ffst===s?" selected":"")+">"+s+"</option>"}).join("")+'</select></div><div id="rows">'+rows()+"</div>"}
function vPay(){var a=D.filter(live),m=iso(new Date()).slice(0,7),sum=function(L,f){return L.reduce(function(x,b){return x+f(b)},0)};
var L=a.slice().sort(function(x,y){return bal(y)-bal(x)||y.date.localeCompare(x.date)});
return'<div class="tiles">'+tile(R(sum(D,function(b){return b.paid})),"Collected, all time")+tile(R(sum(D.filter(function(b){return b.date.slice(0,7)===m}),function(b){return b.paid})),"Collected this month")+tile(R(sum(a,bal)),"Outstanding")+tile(a.filter(function(b){return bal(b)>0}).length,"Unpaid bookings")+'</div><div class="tw"><table><tr><th>Client</th><th>Consultation</th><th>Fee</th><th>Paid</th><th>Balance</th><th>Status</th><th></th></tr>'
+L.map(function(b){return"<tr><td><b>"+esc(b.name)+"</b><br><small>"+sf(b.staff).s+"</small></td><td>"+nice(b.date)+" "+b.time+"</td><td>"+R(b.fee)+"</td><td>"+R(b.paid)+"</td><td>"+R(bal(b))+"</td><td>"+pill("p-"+ps(b),ps(b))+'</td><td>'+(bal(b)?'<button class="btn wa sm" data-wa="'+b.id+'|pay">Request</button> ':"")+'<button class="btn g sm" data-open="'+b.id+'">Record</button></td></tr>'}).join("")+"</table></div>"
+'<p class="note">Demo: payments are recorded by hand. At launch, a PayFast or Ozow link sent in the “Request payment” message can update this automatically.</p>'}
function render(){document.querySelectorAll("#tabs a").forEach(function(b){b.classList.toggle("on",b.dataset.tab===tab)});$("main").innerHTML=({overview:vOver,calendar:vCal,bookings:vList,payments:vPay})[tab]()}
var F=$("bf"),cur=null;
function fv(){var d=Object.fromEntries(new FormData(F).entries());d.fee=+d.fee||0;d.paid=+d.paid||0;return d}
function warn(){var b=fv();b.id=cur?cur.id:0;$("cw").textContent=clash(b)?"⚠ "+sf(b.staff).s+" already has a booking at "+b.time+" on "+nice(b.date)+".":""}
function openB(id,pre){cur=id?D.filter(function(b){return String(b.id)===String(id)})[0]:null;var b=cur||Object.assign({name:"",phone:"",email:"",matter:"Property transfer",date:day,time:"09:00",mode:"In person",staff:"chantel",status:"Pending",fee:FEE,paid:0,notes:""},pre||{});
$("dt").textContent=cur?"Booking · "+b.name:"New booking";$("del").style.display=cur?"":"none";
["name","phone","email","matter","date","time","mode","staff","status","fee","paid","notes"].forEach(function(k){F.elements[k].value=b[k]});warn();$("dlg").showModal()}
$("fm").innerHTML=Object.keys(M).map(function(k){return"<option>"+k+"</option>"}).join("");$("ft").innerHTML=T.map(function(t){return"<option>"+t+"</option>"}).join("");
$("fst").innerHTML=S.map(function(s){return'<option value="'+s.id+'">'+s.n+"</option>"}).join("");$("fss").innerHTML=ST.map(function(s){return"<option>"+s+"</option>"}).join("");
F.elements.matter.addEventListener("change",function(){if(!cur)F.elements.staff.value=M[F.elements.matter.value]||"alice";warn()});
["staff","date","time"].forEach(function(k){F.elements[k].addEventListener("change",warn)});
F.addEventListener("submit",function(){var d=fv();if(cur)Object.assign(cur,d);else{d.id=Date.now();D.push(d)}save()});
$("cx").onclick=function(){$("dlg").close()};
$("full").onclick=function(){F.elements.paid.value=F.elements.fee.value};
$("free").onclick=function(){var s=F.elements.staff.value,d=iso(new Date());for(var i=0;i<14;i++){var dt=addDays(d,i),w=new Date(dt+"T00:00").getDay();if(w===0||w===6)continue;for(var j=0;j<T.length;j++){if(!D.some(function(o){return live(o)&&o.staff===s&&o.date===dt&&o.time===T[j]&&(!cur||o.id!==cur.id)})){F.elements.date.value=dt;F.elements.time.value=T[j];warn();return}}}};
var dt2;$("del").onclick=function(){var b=$("del");if(b.dataset.ok){D=D.filter(function(x){return x!==cur});b.dataset.ok="";b.textContent="Delete";$("dlg").close();save()}else{b.dataset.ok="1";b.textContent="Click again to delete";clearTimeout(dt2);dt2=setTimeout(function(){b.dataset.ok="";b.textContent="Delete"},3000)}};
document.querySelectorAll("[data-d]").forEach(function(b){b.onclick=function(){var x=fv();window.open(wl(x,b.dataset.d),"_blank")}});
$("new").onclick=function(){openB(null)};
document.addEventListener("click",function(e){var t=e.target.closest("[data-tab],[data-open],[data-add],[data-day],[data-wa]");if(!t)return;var d=t.dataset;
if(d.wa){var q=d.wa.split("|"),b=D.filter(function(x){return String(x.id)===q[0]})[0];if(b)window.open(wl(b,q[1]),"_blank")}
else if(d.open)openB(d.open);else if(d.add){var p=d.add.split("|");openB(null,{staff:p[0],time:p[1],date:day})}
else if(d.day){day=d.day==="0"?iso(new Date()):addDays(day,+d.day);render()}});
document.addEventListener("input",function(e){if(e.target.id==="fq"){fq=e.target.value;$("rows").innerHTML=rows()}});
document.addEventListener("change",function(e){if(e.target.id==="ffs"||e.target.id==="ffst"){ffs=$("ffs").value;ffst=$("ffst").value;$("rows").innerHTML=rows()}});
render();