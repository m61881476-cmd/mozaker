/* المظهر قبل ما الصفحة تترسم، وApp */
try{var p=JSON.parse(localStorage.getItem('mz:pre')||'{}'),r=document.documentElement;if(p.theme==='light'||p.theme==='dark')r.dataset.theme=p.theme;if(p.accent)r.dataset.accent=p.accent;if(p.motion==='reduce')r.dataset.motion='reduce';if(p.fs)r.style.setProperty('--fs',p.fs+'px')}catch(e){}
self.App = {};
