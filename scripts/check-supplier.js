(async()=>{
  const api='http://localhost:3001/api';
  const fetchJson = async (url, opts={})=>{ const r=await fetch(url, opts); const t=await r.text(); try{return JSON.parse(t);}catch(e){return t;} };
  const login = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'mfg@local.test', password:'Pass123!' }) });
  const token = login.accessToken; console.log('mfg token present:', !!token);
  const res = await fetchJson(`${api}/supplier/enquiries`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('supplier enquiries:', JSON.stringify(res, null, 2));
})();
