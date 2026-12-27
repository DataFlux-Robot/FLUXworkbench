// Protected destinations always enter via a document request, not the React router.
(()=>{
  function privateRoute(url) {return url.origin===location.origin && /^\/(?:en\/)?(?:delivery|fluxfind)(?:\/|$)/.test(url.pathname)}
  addEventListener('click',e=>{
    const a=e.composedPath().find(n=>n instanceof HTMLAnchorElement)
    if(!a || !privateRoute(new URL(a.href)))return
    e.stopImmediatePropagation()
  },true)
  for(const method of ['pushState','replaceState']){
    const original=history[method]
    history[method]=function(state,title,to){
      if(to!=null && privateRoute(new URL(to,location.href))){location.assign(to);return}
      return original.apply(this,arguments)
    }
  }
})()
