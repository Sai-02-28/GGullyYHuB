(async()=>{
  const api='http://localhost:3001/api';
  const fetchJson = async (url, opts={})=>{ const r=await fetch(url, opts); const t=await r.text(); try{return JSON.parse(t);}catch(e){return t;} };
  const login = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'admin@local.test', password:'Pass123!' }) });
  console.log('login', login);
  const token = login.accessToken;
  const res = await fetchJson(`${api}/enquiries?search=ENQ0009`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('enquiries', JSON.stringify(res, null, 2));
})();
