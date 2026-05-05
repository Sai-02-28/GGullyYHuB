(async()=>{
  const api='http://localhost:3001/api';
  const fetchJson = async (url, opts={})=>{ const r=await fetch(url, opts); const t=await r.text(); try{return {status:r.status, body:JSON.parse(t)}}catch(e){return {status:r.status, body:t}} };
  const enquiryId='cmosp205r00086evlnepfhf9i';
  let res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'mfg@local.test', password:'Pass123!' }) });
  const mfgToken = res.body.accessToken; console.log('mfg token', !!mfgToken);
  res = await fetchJson(`${api}/supplier/quotes/${enquiryId}`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${mfgToken}`}, body: JSON.stringify({ amount:75000, deliveryDays:14, description:'Competitive quote' }) });
  console.log('submit quote', res.status, JSON.stringify(res.body));

  // fetch buyer notifications
  res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'buyer@local.test', password:'Pass123!' }) });
  const buyerToken = res.body.accessToken; console.log('buyer token present', !!buyerToken);
  res = await fetchJson(`${api}/notifications`, { method:'GET', headers:{'Authorization':`Bearer ${buyerToken}`}});
  console.log('buyer notifications:', JSON.stringify(res.body).slice(0,1000));
})();
