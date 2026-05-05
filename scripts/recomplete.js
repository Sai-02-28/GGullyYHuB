(async()=>{
  const api='http://localhost:3001/api';
  const id='cmosp205r00086evlnepfhf9i';
  const r=await fetch(`${api}/enquiries/${id}/complete`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({})});
  const t=await r.text();
  console.log('status', r.status, t);
})();
