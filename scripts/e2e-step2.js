(async function(){
  const api = 'http://localhost:3001/api';
  const log = (...a) => console.log(...a);
  const fetchJson = async (url, opts) => { const r = await fetch(url, opts); const t = await r.text(); try { return { status: r.status, body: JSON.parse(t) }; } catch(e) { return { status: r.status, body: t }; } };
  try {
    log('fetch categories');
    let res = await fetchJson(`${api}/categories`);
    const cats = res.body.data || res.body;
    if (!cats || cats.length===0) { log('No categories available, aborting'); return; }
    const cid = cats[0].id; log('using category', cid);

    // find manufacturer
    res = await fetchJson(`${api}/manufacturers`);
    const mfg = (res.body.data||res.body).find(m=>m.email==='mfg@local.test' || m.user?.email==='mfg@local.test');
    if (!mfg) { log('Manufacturer not found'); return; }
    log('manufacturer id', mfg.id);

    // login as manufacturer to get token
    res = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'mfg@local.test', password:'Pass123!' }) });
    const mfgToken = res.body.accessToken; log('mfg login', res.status);

    // update manufacturer categories
    res = await fetchJson(`${api}/manufacturers/${mfg.id}`, { method:'PATCH', headers:{'Content-Type':'application/json', 'Authorization': `Bearer ${mfgToken}`}, body: JSON.stringify({ categoryIds: [cid] }) });
    log('update manufacturer status', res.status);

    // find enquiry by number
    res = await fetchJson(`${api}/enquiries?search=ENQ0009`);
    const enq = (res.body.data||res.body).data ? (res.body.data||res.body).data[0] : (res.body.data||res.body)[0];
    if (!enq) { log('Enquiry ENQ0009 not found'); return; }
    log('found enquiry', enq.id);

    // re-run complete to trigger matching
    res = await fetchJson(`${api}/enquiries/${enq.id}/complete`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({}) });
    log('re-complete status', res.status);

    // fetch supplier matched enquiries
    res = await fetchJson(`${api}/supplier/enquiries`, { method:'GET', headers:{'Authorization':`Bearer ${mfgToken}`} });
    log('supplier enquiries status', res.status, JSON.stringify(res.body).slice(0,400));
  } catch (err) { console.error(err); }
})();
