// Página de una habitación. Fotos, textos y precios salen del mismo contenido que la portada (Supabase).
// <body data-habitacion="N"> dice cuál es, por su posición en hospedaje.habitaciones.
(function(){
  var URL_DATOS='https://xvklbkptoslebfwwvnhy.supabase.co/rest/v1/paginas?slug=eq.selva&select=datos';
  var LLAVE='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh2a2xia3B0b3NsZWJmd3d2bmh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3OTg3MjQsImV4cCI6MjA5NDM3NDcyNH0.5zTaHUqHQH4CYslGhxb0VCAWkr5hei9FuT8YNn315Ag';
  var $=function(id){return document.getElementById(id);};
  var n=Number(document.body.dataset.habitacion), fotos=[], cual=0;
  function enlace(numero,nombre){
    $('wa').href='https://wa.me/'+numero+'?text='+encodeURIComponent('Hola, quiero consultar la habitación '+nombre+' en Selva del Río.');
  }
  function ver(i){ cual=(i+fotos.length)%fotos.length; $('grande').src=fotos[cual]; $('grande').alt='Foto '+(cual+1)+' de '+fotos.length; }
  function pintar(d){
    var h=d.hospedaje.habitaciones[n], t=h.tarifas||{};
    $('nombre').textContent=h.nombre;
    enlace((d.contacto&&d.contacto.whatsapp)||'573016453385',h.nombre);
    // La descripción de las múltiples ya trae esta frase; aquí va aparte, junto a los precios.
    $('desc').textContent=(h.descripcion||'').replace(/\s*Tarifa por (persona|habitación)\.?\s*$/i,'');
    [['lun_vie','Lunes a viernes'],['sab_dom','Sábado y domingo'],['temporada_alta','Temporada alta']].forEach(function(p){
      if(!t[p[0]]) return;
      var f=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');
      a.textContent=p[1]; b.textContent='$'+Number(t[p[0]]).toLocaleString('es-CO'); f.append(a,b); $('precios').append(f);
    });
    $('nota').hidden=false;
    fotos=(h.fotos&&h.fotos.length?h.fotos:[h.foto]).filter(function(u){return u&&u.indexOf('data:')!==0;});
    fotos.forEach(function(u,i){
      var b=document.createElement('button'),m=document.createElement('img');
      b.type='button'; b.setAttribute('aria-label','Ampliar foto '+(i+1)+' de '+fotos.length);
      m.src=u; m.alt=h.nombre+', foto '+(i+1); if(i>1) m.loading='lazy';
      b.onclick=function(){ ver(i); $('visor').showModal(); }; b.append(m); $('fotos').append(b);
    });
    if(fotos.length>1){
      var c=$('cuenta'), pon=function(){ c.textContent=(Math.round($('fotos').scrollLeft/$('fotos').clientWidth)+1)+' / '+fotos.length; };
      c.hidden=false; pon(); $('fotos').addEventListener('scroll',pon,{passive:true});
    } else { $('antes').hidden=$('despues').hidden=true; }
    var v=(h.videos||[])[0];
    if(v){ $('video').src=v+'#t=0.5'; $('seccion-video').hidden=false; }
  }
  enlace('573016453385',$('nombre').textContent);
  $('cerrar').onclick=function(){ $('visor').close(); };
  $('antes').onclick=function(){ ver(cual-1); };
  $('despues').onclick=function(){ ver(cual+1); };
  $('visor').addEventListener('click',function(e){ if(e.target===$('grande')&&fotos.length>1) ver(cual+1); });
  $('visor').addEventListener('keydown',function(e){ if(fotos.length<2) return; if(e.key==='ArrowLeft') ver(cual-1); if(e.key==='ArrowRight') ver(cual+1); });
  fetch(URL_DATOS,{headers:{apikey:LLAVE,Authorization:'Bearer '+LLAVE}})
    .then(function(r){ if(!r.ok) throw r.status; return r.json(); })
    .then(function(f){ pintar(f[0].datos); })
    .catch(function(){ if(!fotos.length) $('desc').textContent='No pudimos cargar las fotos y los precios. Escríbenos por WhatsApp y te los enviamos.'; });
})();
