/* Hamim Bhai — shared site layer. Reads settings saved by the admin (Site Editor)
   and applies them live on every page: name, logo, Telegram button, socials, custom buttons, banner, CSS/HTML. */
(function(){
  var DEFAULT_NAME="Hamim Bhai";
  var ICONS={
    telegram:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M21.6 3.2 18.4 20c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.6.6-1.2.6l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L5.6 13.6.7 12c-1.1-.3-1.1-1.1.2-1.6L20 3c.9-.3 1.7.2 1.6.2z"/></svg>',
    youtube:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12c0 1.6.2 3.2.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.3-1.6.5-3.2.5-4.8s-.2-3.2-.5-4.8zM9.7 15.5v-7l6 3.5-6 3.5z"/></svg>',
    facebook:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
    tiktok:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.6 2h-3.2v13.4a2.8 2.8 0 1 1-2-2.7V9.4a6 6 0 1 0 5.2 5.9V8.6a7.3 7.3 0 0 0 4.3 1.4V6.8a4.3 4.3 0 0 1-4.3-4.8z"/></svg>',
    link:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>'
  };
  function el(tag,attrs,html){var e=document.createElement(tag);for(var k in (attrs||{}))e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e}
  function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function safe(u){u=String(u||"").trim();return /^(https?:\/\/|\/)/i.test(u)?u:""}

  function applyName(cfg){
    var n=cfg.site_name||DEFAULT_NAME; if(n===DEFAULT_NAME)return;
    document.title=document.title.split(DEFAULT_NAME).join(n);
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),t,list=[];
    while(t=w.nextNode()){ if(t.nodeValue.indexOf(DEFAULT_NAME)>-1 && !/^(SCRIPT|STYLE)$/.test(t.parentNode.nodeName))list.push(t) }
    list.forEach(function(x){x.nodeValue=x.nodeValue.split(DEFAULT_NAME).join(n)});
    var bn=document.querySelector(".bn"); if(bn&&bn.textContent.indexOf(n)<0)bn.textContent=n;
    var m=document.getElementById("mono"); if(m)m.textContent=n.replace(/[^A-Za-z0-9 ]/g,"").split(/\s+/).map(function(p){return p[0]||""}).join("").slice(0,2).toUpperCase()||"HB";
  }
  function applyTagline(cfg){var bs=document.querySelector(".bs"); if(bs&&cfg.tagline)bs.textContent=cfg.tagline}
  function applyLogo(cfg){
    var u=cfg.logo_url; if(!u)return;
    document.querySelectorAll("img").forEach(function(im){
      var s=im.getAttribute("src")||"";
      if(im.id==="logo"||/hamim_logo|_logo\./i.test(s)||im.hasAttribute("data-img")){
        im.onload=function(){im.style.display="block";var m=document.getElementById("mono");if(m)m.style.display="none"};
        im.src=u;
      }
    });
  }
  function banner(cfg){
    if(!cfg.announcement)return;
    if(sessionStorage&&sessionStorage.getItem("hb_ann")===cfg.announcement)return;
    var b=el("div",{id:"hb-ann"},'<span>'+esc(cfg.announcement)+'</span><button type="button" aria-label="Close">×</button>');
    b.querySelector("button").onclick=function(){b.remove();try{sessionStorage.setItem("hb_ann",cfg.announcement)}catch(e){}};
    document.body.appendChild(b);
  }
  function dock(cfg){
    var d=el("div",{id:"hb-dock"}), tg=safe(cfg.telegram_url);
    var socials=[["youtube","YouTube",cfg.youtube_url],["facebook","Facebook",cfg.facebook_url],["tiktok","TikTok",cfg.tiktok_url]].filter(function(x){return safe(x[2])});
    (cfg.buttons||[]).forEach(function(b){ if(safe(b.url)&&b.label) d.appendChild(el("a",{"class":"hb-pill hb-alt",href:safe(b.url),target:"_blank",rel:"noopener noreferrer"},ICONS.link+'<span>'+esc(b.label)+'</span>')) });
    if(socials.length){var row=el("div",{"class":"hb-soc"});socials.forEach(function(x){row.appendChild(el("a",{"class":"hb-ic hb-"+x[0],href:safe(x[2]),target:"_blank",rel:"noopener noreferrer","aria-label":x[1],title:x[1]},ICONS[x[0]]))});d.appendChild(row)}
    if(tg)d.appendChild(el("a",{"class":"hb-pill hb-tg",href:tg,target:"_blank",rel:"noopener noreferrer"},'<span class="hb-tgi">'+ICONS.telegram+'</span><span>'+esc(cfg.telegram_text||"Join Telegram")+'</span>'));
    document.body.appendChild(d);
  }
  function css(cfg){
    var c=`#hb-dock{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;flex-direction:column;align-items:flex-end;gap:9px;font-family:Inter,Arial,sans-serif}
#hb-dock .hb-pill{display:flex;align-items:center;gap:9px;padding:11px 18px;border-radius:999px;color:#fff;font-weight:800;font-size:13px;text-decoration:none;box-shadow:0 8px 26px rgba(0,0,0,.45);transition:.2s}
#hb-dock .hb-tg{background:linear-gradient(110deg,#229ED9,#1b7fb8);box-shadow:0 8px 26px rgba(34,158,217,.45)}
#hb-dock .hb-tgi{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.2)}
#hb-dock .hb-alt{background:#121a2e;border:1px solid rgba(255,255,255,.14)}
#hb-dock .hb-pill:hover{transform:translateY(-2px);filter:brightness(1.1)}
#hb-dock .hb-soc{display:flex;gap:8px}
#hb-dock .hb-ic{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.4);transition:.2s}
#hb-dock .hb-ic:hover{transform:translateY(-2px)}
.hb-youtube{background:#ff0033}.hb-facebook{background:#1877f2}.hb-tiktok{background:#000;border:1px solid rgba(255,255,255,.3)}
#hb-ann{position:fixed;top:0;left:0;right:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;gap:12px;padding:9px 40px 9px 14px;background:linear-gradient(90deg,#1d4ed8,#0ea5e9);color:#fff;font:600 13px Inter,Arial,sans-serif;text-align:center}
#hb-ann button{position:absolute;right:10px;top:50%;transform:translateY(-50%);border:0;background:rgba(255,255,255,.2);color:#fff;width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:16px;line-height:1}
@media(max-width:520px){#hb-dock{right:10px;bottom:10px}#hb-dock .hb-pill{padding:9px 14px;font-size:12px}}`;
    document.head.appendChild(el("style",{id:"hb-style"},c));
    if(cfg.custom_css)document.head.appendChild(el("style",{id:"hb-custom-css"},cfg.custom_css));
  }
  function customHtml(cfg){
    if(!cfg.custom_html)return;
    var box=el("div",{id:"hb-custom"});box.innerHTML=cfg.custom_html;document.body.appendChild(box);
    box.querySelectorAll("script").forEach(function(o){var n=document.createElement("script");for(var i=0;i<o.attributes.length;i++)n.setAttribute(o.attributes[i].name,o.attributes[i].value);n.text=o.text;o.parentNode.replaceChild(n,o)});
  }

  /* ---------- Design effects (all optional, toggled by admin) ---------- */
  var FONTS={orbitron:["Orbitron","https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&display=swap"],poppins:["Poppins","https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&display=swap"],hind:["'Hind Siliguri'","https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap"],mono:["ui-monospace,Menlo,Consolas,monospace",""]};
  function design(cfg){
    var d=cfg.design||{}, css="", reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(d.scale&&d.scale!==100)css+="body{zoom:"+(d.scale/100)+"}";
    if(d.font&&FONTS[d.font]){
      if(FONTS[d.font][1])document.head.appendChild(el("link",{rel:"stylesheet",href:FONTS[d.font][1]}));
      css+="body,button,input,select,textarea{font-family:"+FONTS[d.font][0]+",Inter,Arial,sans-serif !important}";
    }
    if(d.text_case==="upper"||d.text_case==="lower"){
      var tc=d.text_case==="upper"?"uppercase":"lowercase";
      css+="h1,h2,h3,h4,button,label,.card-title,.bn,.bs,.tb-brand,.tb-name,.tb-sub,.nav-btn,.tab,.btn,.launch-btn,.lbl,.intro-title,.stat-box .lbl,#hb-dock .hb-pill,#hb-ann{text-transform:"+tc+" !important}";
    }
    var g=d.glow_color||"#3b82f6";
    if(d.neon){
      css+=".bn,.tb-brand,.brand-name,h1,h2,.card-title,.intro-title,.tb-name{text-shadow:0 0 6px "+g+",0 0 16px "+g+",0 0 32px "+g+" !important}"
        +".btn,.launch-btn,.nav-btn.active,.tab.on{box-shadow:0 0 14px "+g+",0 0 30px "+g+"66 !important}"
        +"input:focus{box-shadow:0 0 0 2px "+g+",0 0 22px "+g+" !important}";
    }
    if(d.glow_cards&&!reduce){
      css+="@keyframes hbPulse{0%,100%{box-shadow:0 0 6px "+g+"55,0 0 0 1px "+g+"55}50%{box-shadow:0 0 26px "+g+"cc,0 0 0 1px "+g+"}}"
        +".card,.stat-box,.guild-card,.clan-hero,.modal{animation:hbPulse 3.2s ease-in-out infinite !important}";
    }
    if(d.rainbow_title&&!reduce){
      css+="@keyframes hbHue{to{filter:hue-rotate(360deg)}}.bn,.tb-brand,.brand-name,.tb-name{animation:hbHue 6s linear infinite !important;color:#4da3ff}";
    }
    if(d.bg_anim){
      css+="@keyframes hbShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}"
        +"#hb-bg{position:fixed;inset:0;z-index:2147482000;pointer-events:none;opacity:.32;mix-blend-mode:screen;background:linear-gradient(120deg,"+d.bg1+","+d.bg2+","+d.bg3+","+d.bg1+");background-size:400% 400%;"+(reduce?"":"animation:hbShift "+(d.bg_speed||12)+"s ease infinite")+"}";
      document.body.appendChild(el("div",{id:"hb-bg","aria-hidden":"true"}));
    }
    if(css)document.head.appendChild(el("style",{id:"hb-design"},css));
    if(!reduce&&(d.rain||d.snow||d.stars))particles(d);
  }
  function particles(d){
    var c=el("canvas",{id:"hb-fx","aria-hidden":"true"});
    c.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:2147482001;pointer-events:none";
    document.body.appendChild(c);
    var x=c.getContext("2d"),W=0,H=0,rain=[],snow=[],stars=[];
    function size(){W=c.width=innerWidth;H=c.height=innerHeight}
    size();addEventListener("resize",size);
    var rn=d.rain?Math.round((d.rain_amount||60)*(W<600?1.2:2)):0;
    for(var i=0;i<rn;i++)rain.push({x:Math.random()*W,y:Math.random()*H,l:10+Math.random()*18,v:9+Math.random()*9});
    if(d.snow)for(i=0;i<(W<600?50:110);i++)snow.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.6,v:.5+Math.random()*1.3,p:Math.random()*6});
    if(d.stars)for(i=0;i<(W<600?55:110);i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:.5+Math.random()*1.4,p:Math.random()*6,s:.015+Math.random()*.03});
    var t=0;
    (function loop(){
      x.clearRect(0,0,W,H);t++;
      if(rain.length){x.strokeStyle=d.rain_color||"#8ab4ff";x.globalAlpha=.55;x.lineWidth=1.2;x.beginPath();
        rain.forEach(function(r){x.moveTo(r.x,r.y);x.lineTo(r.x-r.l*.18,r.y+r.l);r.y+=r.v;r.x-=r.v*.18;if(r.y>H){r.y=-20;r.x=Math.random()*(W+80)}});x.stroke()}
      if(snow.length){x.fillStyle="#fff";x.globalAlpha=.85;snow.forEach(function(s){x.beginPath();x.arc(s.x+Math.sin(t*.01+s.p)*14,s.y,s.r,0,6.3);x.fill();s.y+=s.v;if(s.y>H+5){s.y=-5;s.x=Math.random()*W}})}
      if(stars.length){x.fillStyle="#fff";stars.forEach(function(s){x.globalAlpha=.25+.75*Math.abs(Math.sin(t*s.s+s.p));x.beginPath();x.arc(s.x,s.y,s.r,0,6.3);x.fill()})}
      x.globalAlpha=1;requestAnimationFrame(loop);
    })();
  }
  function run(cfg){
    window.HB_SITE=cfg;
    css(cfg);design(cfg);applyName(cfg);applyTagline(cfg);applyLogo(cfg);banner(cfg);dock(cfg);customHtml(cfg);
    var mo=new MutationObserver(function(){applyLogo(cfg)});mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect()},8000);
    document.dispatchEvent(new CustomEvent("hb-site-ready",{detail:cfg}));
  }
  function start(){fetch("/api/site",{cache:"no-store"}).then(function(r){return r.json()}).then(run).catch(function(){})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
