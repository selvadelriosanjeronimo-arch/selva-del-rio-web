// Carta del restaurante. Muestra el PDF subido desde el panel (carta.pdf en Supabase) o, si no hay, /carta/carta.pdf. Esta dirección no cambia
// aunque se cambie el PDF, por eso es la que manda el bot de WhatsApp.
(function(){
  var URL_DATOS='https://xvklbkptoslebfwwvnhy.supabase.co/rest/v1/paginas?slug=eq.selva&select=datos';
  var LLAVE='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh2a2xia3B0b3NsZWJmd3d2bmh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3OTg3MjQsImV4cCI6MjA5NDM3NDcyNH0.5zTaHUqHQH4CYslGhxb0VCAWkr5hei9FuT8YNn315Ag';
  var PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
  var $=function(id){return document.getElementById(id);};
  function enlace(numero){ $('wa').href='https://wa.me/'+numero+'?text='+encodeURIComponent('Hola, tengo una pregunta sobre la carta de Selva del Río.'); }
  function decir(t){ $('estado').textContent=t; $('estado').hidden=!t; }
  async function dibujar(url){
    var lib=await import(PDFJS+'legacy/build/pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc=PDFJS+'legacy/build/pdf.worker.min.mjs';
    var pdf=await lib.getDocument({url:url,cMapUrl:PDFJS+'cmaps/',standardFontDataUrl:PDFJS+'standard_fonts/',wasmUrl:PDFJS+'wasm/',iccUrl:PDFJS+'iccs/'}).promise;
    // Cada hoja se dibuja cuando está por verse: así una carta larga no llena la memoria del celular.
    var ojo=new IntersectionObserver(function(vistas){
      vistas.forEach(function(v){
        if(!v.isIntersecting) return;
        ojo.unobserve(v.target);
        pintar(v.target).catch(function(){ decir('Una parte de la carta no cargó. Ábrela en PDF con este enlace.'); });
      });
    },{rootMargin:'800px 0px'});
    async function pintar(c){
      var hoja=c._hoja, base=hoja.getViewport({scale:1});
      var ancho=Math.min(c.clientWidth*(window.devicePixelRatio||1),1600);
      var vista=hoja.getViewport({scale:ancho/base.width});
      c.width=Math.floor(vista.width); c.height=Math.floor(vista.height);
      await hoja.render({canvas:c,viewport:vista}).promise;
    }
    for(var i=1;i<=pdf.numPages;i++){
      var hoja=await pdf.getPage(i), m=hoja.getViewport({scale:1}), c=document.createElement('canvas');
      c._hoja=hoja; c.style.aspectRatio=m.width+' / '+m.height;
      c.setAttribute('role','img'); c.setAttribute('aria-label','Carta, página '+i+' de '+pdf.numPages);
      $('hojas').append(c); ojo.observe(c);
    }
  }
  enlace('573016453385');
  fetch(URL_DATOS,{headers:{apikey:LLAVE,Authorization:'Bearer '+LLAVE}})
    .then(function(r){ if(!r.ok) throw r.status; return r.json(); })
    .then(function(f){
      var d=f[0].datos, url=d.carta&&d.carta.pdf;
      if(d.contacto&&d.contacto.whatsapp) enlace(d.contacto.whatsapp);
      return url;
    })
    .catch(function(){})
    .then(function(url){
      url=url||'/carta/carta.pdf';
      $('abrir').href=url; $('abrir').hidden=false;
      return dibujar(url);
    })
    .then(function(){ decir(''); },function(){ decir('Toca el enlace para ver la carta.'); });
})();
