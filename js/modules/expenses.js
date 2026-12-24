const Exp={
  render(){
    const f=S.expF;
    const chips=[['all','All','repeat'],['Streaming','Stream','chart'],['Music','Music','star'],['VPN','VPN','shield'],['Cloud','Cloud','archive'],['Fitness','Fitness','target'],['Gaming','Gaming','grid'],['AI','AI','sparkles'],['Productivity','Prod','briefcase'],['Security','Security','key'],['News','News','book'],['Other','Other','package']];
    const ci=document.getElementById('expChips');
    if(ci)ci.innerHTML=chips.map(([v,l,ic])=>`<button type="button" class="chip${v===f?' on':''}" aria-pressed="${v===f}" data-act="S.expF='${v}';Exp.render()">${l}</button>`).join('');
    const toMonthlyPKR=e=>{const a=parseFloat(String(e.amount||0).replace(/,/g,''))||0;const freq=(e.frequency||e.cycle||'monthly').toLowerCase();let monthly=a;if(freq.includes('year')||freq.includes('annual'))monthly=a/12;else if(freq.includes('week'))monthly=a*52/12;else if(freq.includes('quarter'))monthly=a/3;else if(freq.includes('one')||freq.includes('once'))monthly=0;return typeof CurrencyEngine!=='undefined'?CurrencyEngine.toBase(monthly,e.currency||S.user.currency||'PKR'):monthly;};
    const data=S.expenses.filter(e=>f==='all'||e.category===f);
    const active=data.filter(e=>e.active);
    const totalPKR=active.reduce((a,e)=>a+toMonthlyPKR(e),0);
    const total=typeof CurrencyEngine!=='undefined'?CurrencyEngine.fromBase(totalPKR,S.user.currency||'PKR'):totalPKR;
    const sm=document.getElementById('expSummary');
    if(sm){
      const byCat={};active.forEach(e=>{const c=e.category||'Other';byCat[c]=(byCat[c]||0)+toMonthlyPKR(e);});
      const cats=Object.entries(byCat).filter(c=>c[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5),max=cats.length?cats[0][1]:1,cur=S.user.currency||'PKR';
      const paused=S.expenses.filter(e=>!e.active).length;
      sm.innerHTML=S.expenses.length?`<dl class="lg-defs"><div><dt>A year</dt><dd class="sens">${U.fmtDisplay(total*12,cur)}</dd></div>${paused?`<div><dt>Paused</dt><dd>${paused}</dd></div>`:''}</dl>`+(cats.length>1?`<div class="lg-bars">${cats.map(([c,v])=>`<div><span>${escHtml(c)}</span><i style="width:${Math.max(1,v/max*100).toFixed(1)}%"></i><span class="sens">${U.fmtCur(v,cur)}</span></div>`).join('')}</div>`:''):'';
    }
    const el=document.getElementById('expItems');if(!el)return;
    if(!data.length){el.innerHTML=`<div class="empty-ios"><div class="ei-ic">${VC.icon('repeat',32)}</div><div class="ei-title">No expenses yet</div><div class="ei-sub">Track recurring bills and subscriptions — Netflix, Spotify, gym, insurance, rent and more.</div><div class="vc-ix-33"><button type="button" class="btn btn-p" data-act="Exp.openAdd()">+ Add Expense</button></div></div>`;return;}
    el.innerHTML=data.map(e=>{
      const fromLabel=Exp._fromLabel(e);
      return `<div class="entry"><div class="entry-main"><div class="entry-ic">${VC.expenseIcon(e.icon||VC_SUB_CAT_ICON[e.category]||'repeat',18)}</div><div class="entry-body"><div class="entry-name">${escHtml(e.name)}${!e.active?' <span class="badge b-muted">Paused</span>':''}</div><div class="entry-sub">${escHtml(e.category||'')} ${fromLabel?'· '+escHtml(fromLabel):''} </div><div class="entry-meta">${e.renewalDate?`<span class="badge b-muted">Renews ${Ledger.day(e.renewalDate)}</span>`:''}</div></div>${Ledger.amt(e.amount,e.currency,escHtml((e.cycle||'monthly').toLowerCase()))}<div class="entry-acts">${U.icb(e.active?'moon':'sun',{onclick:`Exp.toggle('${U.actId(e.id)}',${!e.active})`,ariaLabel:e.active?'Pause':'Resume'})}${U.actsEditDel('Exp', e.id)}</div></div></div>`;
    }).join('');
  },
  _fromLabel(e){
    if(e.fromType==='card'&&e.fromId){const c=(S.cards||[]).find(x=>x.id===e.fromId);return c?`Card: ${c.cardName}${c.last4?' •••• '+c.last4:''}`:'Former card';}
    if(e.fromType==='bank'&&e.fromId){const b=(S.banks||[]).find(x=>x.id===e.fromId);return b?`Bank: ${b.bankName}`:'Former bank';}
    return e.from||'';
  },
  toggle(id,v){const e=S.expenses.find(x=>x.id===id);if(e){e.active=v;Store.save();Exp.render();}},
  openAdd(){Modal.open('Add Expense / Subscription',this.form(),`<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-p" data-act="Exp.save()">Save</button>`);setTimeout(()=>{const el=document.getElementById('ef-amt');if(el)U.numInput(el,S.user.currency||'PKR');},60);},
  form(e={}){
    return `${U.pickList('subDL2','sub')}
    <div class="fg"><label class="fl">Name *</label><input class="inp" id="ef-name" value="${escAttr(e.name||'')}" list="subDL2" placeholder="Netflix, Gym, Rent, NordVPN..." data-act-input="Exp.autofill(this.value)" autocomplete="off"></div>
    <div class="fr"><div class="fg"><label class="fl">Category</label><datalist id="efCatDL"><option>Streaming</option><option>Music</option><option>VPN</option><option>Cloud</option><option>Fitness</option><option>Gaming</option><option>AI</option><option>Productivity</option><option>Security</option><option>News</option><option>Utilities</option><option>Rent</option><option>Insurance</option><option>Other</option></datalist><input class="inp" id="ef-cat" value="${escAttr(e.category||'')}" list="efCatDL" placeholder="Streaming, Fitness..."></div><input type="hidden" id="ef-icon" value="${escAttr(e.icon||'repeat')}"></div>
    <div class="fr"><div class="fg"><label class="fl">Amount / month *</label><input class="inp num-inp" id="ef-amt" type="text" inputmode="decimal" pattern="[0-9,\\.]*" value="${escAttr(e.amount||'')}" placeholder="9.99"></div><div class="fg"><label class="fl">Currency</label><select class="inp" id="ef-cur">${U.currencies()}</select></div></div>
    <div class="fr"><div class="fg"><label class="fl">Billing Cycle</label><datalist id="efCycleDL"><option>Daily</option><option>Weekly</option><option>Monthly</option><option>Quarterly</option><option>Every 6 months</option><option>Yearly / Annual</option><option>One-time</option></datalist><input class="inp" id="ef-cycle" value="${escAttr(e.cycle||'')}" list="efCycleDL" placeholder="monthly, yearly..."></div><div class="fg"><label class="fl">Renewal Date</label><input class="inp" id="ef-ren" value="${escAttr(e.renewalDate||'')}" type="date"></div></div>
    <div class="fg"><label class="fl">Billed From (Card / Bank)</label><select class="inp" id="ef-from"><option value="">— Not linked —</option>${(S.cards||[]).map(c=>`<option value="card:${escAttr(U.actId(c.id))}"${e.fromType==='card'&&e.fromId===c.id?' selected':''}>Card: ${escHtml(c.cardName)}${c.last4?' •••• '+c.last4:''}</option>`).join('')}${(S.banks||[]).map(b=>`<option value="bank:${escAttr(U.actId(b.id))}"${e.fromType==='bank'&&e.fromId===b.id?' selected':''}>Bank: ${escHtml(b.bankName)} (${escHtml(b.currency||'')})</option>`).join('')}</select></div>
    <div class="fg"><label class="fl">Notes</label><input class="inp" id="ef-notes" value="${escAttr(e.notes||'')}" placeholder="Account email, plan details..."></div>
    <label class="vc-ix-126"><input type="checkbox" id="ef-active" ${e.active!==false?'checked':''}> Active (counts in monthly total)</label>`;
  },
  autofill(n){
    const s=SUBS_DB.find(x=>x.n.toLowerCase()===n.toLowerCase());
    let cat=s&&s.c, ic=s&&s.ic;
    if(!cat&&typeof WorldSubs!=='undefined'&&WorldSubs.rows){
      const row=WorldSubs.rows.find(r=>String(r[0]).toLowerCase()===String(n).toLowerCase());
      const map={streaming:'Streaming',music:'Music',social:'Other',saas:'Productivity',vpn:'VPN',cloud:'Cloud',gaming:'Gaming',news:'News',fitness:'Fitness',security:'Security',utility:'Utilities'};
      if(row) cat=map[row[2]]||'Other';
    }
    if(!cat)return;
    const c=document.getElementById('ef-cat');const i=document.getElementById('ef-icon');
    if(c&&!c.value)c.value=cat;if(i)i.value=VC_SUB_CAT_ICON[cat]||VC.resolveIconKey(ic)||'repeat';
  },
  save(editId=null){
    const name=document.getElementById('ef-name').value.trim();
    if(!name){Toast.show('Name required','warning');return;}
    const cat=document.getElementById('ef-cat').value.trim();
    const iconKey=VC_SUB_CAT_ICON[cat]||document.getElementById('ef-icon').value.trim()||'repeat';
    const fromRaw=(document.getElementById('ef-from').value||'');
    let fromType='', fromId='', from='';
    if(fromRaw.startsWith('card:')){fromType='card';fromId=fromRaw.slice(5);}
    else if(fromRaw.startsWith('bank:')){fromType='bank';fromId=fromRaw.slice(5);}
    else if(fromRaw){from=fromRaw;}
    const item={id:editId||U.id(),name,category:cat,icon:VC.resolveIconKey(iconKey),amount:parseFloat((document.getElementById('ef-amt').value||'').replace(/,/g,''))||0,currency:document.getElementById('ef-cur').value,fromType,fromId,from:from||Exp._fromLabel({fromType,fromId}),cycle:document.getElementById('ef-cycle').value||'monthly',renewalDate:document.getElementById('ef-ren').value,notes:document.getElementById('ef-notes').value.trim(),active:document.getElementById('ef-active').checked,createdAt:editId?S.expenses.find(x=>x.id===editId)?.createdAt:new Date().toISOString()};
    if(editId)S.expenses=S.expenses.map(x=>x.id===editId?item:x);else S.expenses.push(item);
    Activity.log((editId?'Edited':'Added')+' expense',name);Store.save();Modal.close();this.render();Toast.show(`${editId?'Updated':'Added'}: ${name}`,'success');
  },
  edit(id){const e=S.expenses.find(x=>x.id===id);if(!e)return;Modal.open('Edit Expense',this.form(e),`<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-d btn-sm" data-act="Exp.del('${U.actId(id)}',true)">Delete</button><button type="button" class="btn btn-p" data-act="Exp.save('${U.actId(id)}')">Update</button>`);setTimeout(()=>{const c=document.getElementById('ef-cur');if(c)c.value=e.currency||S.user.currency||'GBP';},60);},
  async del(id,fm=false){if(!await window.__vos_confirm('Move to Trash?'))return;const e=S.expenses.find(x=>x.id===id);if(!e)return;S.trash.push({id:U.id(),type:'expenses',data:e,deletedAt:new Date().toISOString()});S.expenses=S.expenses.filter(x=>x.id!==id);Activity.log('Trashed expense',e.name);Store.save();if(fm)Modal.close();this.render();Toast.show(`Moved to Trash — <button type="button" class="cpbtn" data-act="Trash.restore('${U.actId(S.trash[S.trash.length-1].id)}');this.closest('.toast').remove()">Undo</button>`,'info',6000, true);}
};
