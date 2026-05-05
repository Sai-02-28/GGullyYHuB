(async function(){
  const api = 'http://localhost:3001/api';
  const log = (...a) => console.log(...a);
  const fetchJson = async (url, opts) => {
    const r = await fetch(url, opts);
    const t = await r.text();
    try { return { status: r.status, body: JSON.parse(t) }; } catch(e) { return { status: r.status, body: t }; }
  };
  try {
    log('fetch categories');
    let res = await fetchJson(`${api}/categories`);
    const cats = res.body.data || res.body;
    if (!cats || cats.length===0) { log('No categories available, aborting'); return; }
    const cid = cats[0].id;
    log('using category', cid);

    const registerOrLogin = async (email, password, role, name) => {
      let r = await fetchJson(`${api}/auth/register`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password, name, role }) });
      if (r.status === 409) {
        r = await fetchJson(`${api}/auth/login`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password }) });
        return { status: r.status, token: r.body && r.body.accessToken, body: r.body };
      }
      return { status: r.status, token: r.body && r.body.accessToken, body: r.body };
    };

    log('register admin');
    let adminResp = await registerOrLogin('admin@local.test','Pass123!','ADMIN','Admin');
    log('admin:', adminResp.status, adminResp.body && adminResp.body.user ? adminResp.body.user.email : JSON.stringify(adminResp.body));
    const adminToken = adminResp.token;

    log('register manufacturer user');
    let mfgResp = await registerOrLogin('mfg@local.test','Pass123!','MANUFACTURER','MfgUser');
    const mfgToken = mfgResp.token; log('mfg user status', mfgResp.status);

    log('create manufacturer profile');
    res = await fetchJson(`${api}/manufacturers`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${mfgToken}`}, body: JSON.stringify({ companyName:'ACME Corp', contactPerson:'Alice', email:'mfg@local.test', phone:'9999999999', location:'Mumbai' }) });
    let mfg = res.body;
    // if API didn't return the created manufacturer, fetch the current user's manufacturer profile
    if (!mfg || !mfg.id) {
      const me = await fetchJson(`${api}/manufacturers/me`, { method:'GET', headers:{'Authorization':`Bearer ${mfgToken}`} });
      mfg = me.body;
    }
    log('manufacturer created', mfg && mfg.id);

    log('approve manufacturer as admin');
    if (mfg && mfg.id && adminToken) {
      res = await fetchJson(`${api}/manufacturers/${mfg.id}/approve`, { method:'PATCH', headers:{'Content-Type':'application/json','Authorization':`Bearer ${adminToken}`}, body: JSON.stringify({}) });
      log('approve status', res.status);
    } else {
      log('approve skipped - missing manufacturer id or admin token');
    }

    log('register buyer');
    let buyerResp = await registerOrLogin('buyer@local.test','Pass123!','BUYER','Buyer');
    const buyerToken = buyerResp.token; log('buyer registered', buyerResp.status);

    log('create draft enquiry');
    res = await fetchJson(`${api}/enquiries`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ requirement:'Steel sheets', categoryId: cid, quantity:'100', location:'Mumbai', buyerName:'Buyer', buyerEmail:'buyer@local.test', buyerCompany:'BuyerCo' }) });
    const draft = res.body; log('draft', draft.id, draft.enquiryNumber);

    log('complete enquiry');
    res = await fetchJson(`${api}/enquiries/${draft.id}/complete`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ description:'Need high-grade steel sheets', budgetMin:50000, budgetMax:100000 }) });
    log('complete response', res.status, JSON.stringify(res.body).slice(0,200));

    // Check supplier matched enquiries
    log('supplier get matched enquiries');
    res = await fetchJson(`${api}/supplier/enquiries`, { method:'GET', headers:{'Authorization':`Bearer ${mfgToken}`} });
    log('supplier enquiries', res.status, JSON.stringify(res.body).slice(0,400));

    // If matched, submit quote
    const matched = res.body.data && res.body.data.length ? res.body.data[0] : null;
    if (matched) {
      const enquiryId = matched.enquiryId || (matched.enquiry && matched.enquiry.id);
      if (enquiryId) {
        log('submitting quote as supplier');
        res = await fetchJson(`${api}/supplier/quotes/${enquiryId}`, { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${mfgToken}`}, body: JSON.stringify({ amount: 75000, deliveryDays: 14, description: 'Competitive quote' }) });
        log('submit quote', res.status, JSON.stringify(res.body));
      } else {
        log('matched item missing enquiryId');
      }
    } else {
      log('no matched enquiries for supplier');
    }

    // Check buyer notifications
    log('fetch buyer notifications');
    res = await fetchJson(`${api}/notifications`, { method:'GET', headers:{'Authorization':`Bearer ${buyerToken}`} });
    log('buyer notifications', res.status, JSON.stringify(res.body).slice(0,400));

    log('E2E script finished');
  } catch (err) { console.error('ERROR', err); }
})();
