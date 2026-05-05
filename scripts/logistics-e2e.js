(async()=>{
  const api='http://localhost:3001/api';
  const fetchJson = async (url, opts={})=>{ const r=await fetch(url, opts); const t=await r.text(); try{return {status:r.status, body:JSON.parse(t)}}catch(e){return {status:r.status, body:t}} };
  try{
    // login buyer and ensure buyer profile exists
    let res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'buyer@local.test', password:'Pass123!' }) });
    const buyerToken = res.body.accessToken; console.log('buyer logged in');
    res = await fetchJson(`${api}/buyer-profile`, { method:'GET', headers:{'Authorization':`Bearer ${buyerToken}`} });
    console.log('buyer profile ensured');

    // create shipment as buyer
    res = await fetchJson(`${api}/shipments`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${buyerToken}`}, body: JSON.stringify({ type: 'COURIER', origin: 'Mumbai', destination: 'Delhi', weight: 100, description: 'Sample shipment', contactName:'Buyer', contactPhone:'9999999999' }) });
    const shipment = res.body; console.log('shipment created', shipment.id);

    // register logistics user
    res = await fetchJson(`${api}/auth/register`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'logi@local.test', password:'Pass123!', name:'LogiUser', role:'LOGISTICS' }) });
    const logiToken = res.body.accessToken; console.log('logistics user registered');

    // create provider profile
    res = await fetchJson(`${api}/logistics/register`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${logiToken}`}, body: JSON.stringify({ companyName:'FastMove', contactPerson:'Bob', email:'logi@local.test', phone:'9888888888', location:'Delhi' }) });
    const provider = res.body; console.log('provider created', provider.id);

    // admin approve provider
    res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'admin@local.test', password:'Pass123!' }) });
    const adminToken = res.body.accessToken;
    res = await fetchJson(`${api}/logistics-admin/${provider.id}/status`, { method:'PATCH', headers:{'Content-Type':'application/json','Authorization':`Bearer ${adminToken}`}, body: JSON.stringify({ approved: true }) });
    console.log('provider approved');

    // login logistics and fetch available shipments
    res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'logi@local.test', password:'Pass123!' }) });
    const logiToken2 = res.body.accessToken;
    res = await fetchJson(`${api}/logistics/shipments/available`, { headers:{'Authorization':`Bearer ${logiToken2}`} });
    console.log('available shipments:', JSON.stringify(res.body).slice(0,400));

    // submit transport quote for the created shipment
    res = await fetchJson(`${api}/logistics/shipments/${shipment.id}/quote`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${logiToken2}`}, body: JSON.stringify({ amount: 5000, estimatedDays: 3, notes: 'Fast delivery' }) });
    console.log('transport quote created', res.status, JSON.stringify(res.body).slice(0,200));

    // fetch buyer notifications
    res = await fetchJson(`${api}/notifications`, { headers:{'Authorization':`Bearer ${buyerToken}`} });
    console.log('buyer notifications', JSON.stringify(res.body).slice(0,400));

  } catch(e){ console.error(e); }
})();
