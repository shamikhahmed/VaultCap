const _fuzzD = (str, q) => {
  if (!q) return true;
  const s = (str || '').toLowerCase();
  const ql = q.toLowerCase();
  if (s.includes(ql)) return true;
  if (ql.length < 3) return false;
  const maxD = ql.length <= 5 ? 1 : 2;
  return s.split(/\s+/).some(word => {
    if (Math.abs(word.length - ql.length) > maxD + 1) return false;
    const m = word.length, n = ql.length;
    const dp = Array.from({length: m+1}, (_, i) => Array.from({length: n+1}, (_, j) => i === 0 ? j : j === 0 ? i : 0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = word[i-1] === ql[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    return dp[m][n] <= maxD;
  });
};

const DocsModule={
  filter:'all',
  selectMode:false,
  selected:{},
  // Doc types that need front+back capture (physical ID cards)
  _frontBackTypes:new Set(['nic','driving_license']),
  _needsFrontBack(docType,rawVal){
    if(this._frontBackTypes.has(docType))return true;
    const r=(rawVal||'').toLowerCase();
    return ['cnic','driving','emirates id','iqama','voter','resident permit','brp','biometric'].some(function(kw){return r.includes(kw);});
  },
  _filteredDocs(){
    const q=(document.getElementById('docsQ')?.value||'').toLowerCase();
    return (S.documents||[]).filter(d=>(this.filter==='all'||d.docType===this.filter)&&(!q||_fuzzD(d.title||d.docType||'',q)||_fuzzD(d.holderName,q)||_fuzzD(d.docNumber,q)||_fuzzD(d.issuingCountry,q)||_fuzzD(d.notes,q)||(d.tags||[]).some(t=>_fuzzD(t,q))));
  },
  toggleSelectMode(){
    this.selectMode=!this.selectMode;
    if(!this.selectMode)this.selected={};
    this.render();
  },
  toggleSelect(id){
    if(this.selected[id])delete this.selected[id];
    else this.selected[id]=true;
    this.render();
  },
  selectAllVisible(){
    this._filteredDocs().forEach(d=>{this.selected[d.id]=true;});
    this.render();
  },
  clearSelection(){
    this.selected={};
    this.render();
  },
  render(){
    const ci=document.getElementById('docsChips');
    const el=document.getElementById('docsItems');
    if(!ci||!el)return;
    const cats=[['all','All','id-card'],['passport','Passport','id-card'],['nic','ID','id-card'],['driving_license','Driving','car'],['visa','Visa','arrows'],['property_doc','Property','building'],['insurance_doc','Insurance','shield'],['vehicle_reg','Vehicle Reg','car'],['tax','Tax','receipt'],['medical','Medical','cross'],['warranty','Warranty','receipt'],['contract','Contract','book'],['certificate','Certificate','star'],['other','Other','file']];
    if (typeof FilterChips !== 'undefined') FilterChips.render(ci, cats, this.filter, 'documents', "DocsModule.filter='__V__';DocsModule.render()", 'DocsModule.render()');
    else ci.innerHTML=cats.map(([v,l,ic])=>`<button type="button" class="chip${this.filter===v?' on':''}" aria-pressed="${this.filter===v}" data-act="DocsModule.filter='${v}';DocsModule.render()"><span class="chip-ic" aria-hidden="true">${VC.icon(ic,12)}</span>${l}</button>`).join('');
    const docs=this._filteredDocs();
    const selCount=Object.keys(this.selected).length;
    const toolbar=
      '<div class="docs-toolbar" style="display:flex;gap:8px;flex-wrap:wrap;padding:4px 14px 8px;align-items:center">' +
      (this.selectMode
        ? '<button type="button" class="btn btn-g btn-sm" data-act="DocsModule.toggleSelectMode()">Cancel</button>' +
          '<button type="button" class="btn btn-g btn-sm" data-act="DocsModule.selectAllVisible()">Select all</button>' +
          '<button type="button" class="btn btn-g btn-sm" data-act="DocsModule.clearSelection()">Clear</button>' +
          '<button type="button" class="btn btn-p btn-sm" data-act="DocsModule.exportSelectedPdf()" '+(selCount?'':'disabled')+'>Export PDF ('+selCount+')</button>'
        : '<button type="button" class="btn btn-g btn-sm" data-act="DocsModule.toggleSelectMode()">Select</button>' +
          '<button type="button" class="btn btn-g btn-sm" data-act="DocsModule.exportVisiblePdf()">Export visible PDF</button>' +
          '<button type="button" class="btn btn-p btn-sm" data-act="DocsModule.openAdd()">+ Add</button>') +
      '</div>';
    if(!docs.length){
      el.innerHTML=toolbar+`<div class="empty-ios"><div class="ei-ic">${VC.icon('id-card',32)}</div><div class="ei-title">No documents yet</div><div class="ei-sub">Store passports, IDs, visas, licences — with expiry alerts and photo capture</div><div class="vc-ix-33"><button type="button" class="btn btn-p" data-act="DocsModule.openAdd()">+ Add Document</button></div></div>`;
      return;
    }
    const now=new Date();
    el.innerHTML=toolbar+docs.map(d=>{
      const schema=DOC_SCHEMAS[d.docType]||DOC_SCHEMAS.other;
      const exp=d.expiryDate?new Date(d.expiryDate):null;
      const daysLeft=exp?Math.ceil((exp-now)/864e5):null;
      const expStatus=!exp?'':daysLeft<0?'b-err':daysLeft<=30?'b-warn':daysLeft<=90?'b-ok':'b-muted';
      const expLabel=!exp?'':daysLeft<0?'Expired '+Math.abs(daysLeft)+'d ago':daysLeft<=0?'Expires today':'Exp '+exp.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'});
      const subtitle=[d.holderName,d.issuingCountry,d.docNumber?'Ref: '+d.docNumber.slice(-4).padStart(d.docNumber.length,'•'):''].filter(Boolean).join(' · ');
      const hasPhotos=d.frontPhoto||d.backPhoto;
      const checked=!!this.selected[d.id];
      const selectCtl=this.selectMode
        ? `<button type="button" class="btn btn-g btn-sm" style="min-width:44px;min-height:44px" aria-pressed="${checked?'true':'false'}" aria-label="${checked?'Deselect':'Select'} document" data-act="DocsModule.toggleSelect('${U.actId(d.id)}')">${checked?'✓':'○'}</button>`
        : `${U.icb('pin',{onclick:`DocsModule.pin('${U.actId(d.id)}')`,title:'Pin',class:d.pinned?' on':''})}${U.actsViewEditDel('DocsModule', d.id, 'openDetail')}`;
      return `<div class="entry${checked?' on':''}"><div class="entry-main"><div class="entry-ic">${VC.docIcon(schema,18)}</div><div class="entry-body"><div class="entry-name">${schema.label}${d.docSubType?' — '+d.docSubType:''}</div><div class="entry-sub">${subtitle}</div><div class="entry-meta">${exp?`<span class="badge ${expStatus}">${expLabel}</span>`:''} ${d.notes?'<span class="badge b-muted">Notes</span>':''} ${hasPhotos?'<span class="badge b-info">Photo</span>':''} ${d.linkedEntries?.length?'<span class="badge b-muted">Linked</span>':''}</div></div><div class="entry-acts">${selectCtl}</div></div></div>`;
    }).join('');
  },
  /** Which soft ID check applies to a field of this document type (IdCheck kinds). */
  _checkKind(schema,fid){
    const key=Object.keys(DOC_SCHEMAS).find(k=>DOC_SCHEMAS[k]===schema)||'';
    if(fid==='mrzLine')return 'mrz';
    if(fid==='docNumber'&&key==='passport')return 'passport';
    if(fid==='docNumber'&&key==='nic')return 'nic';
    if(fid==='referenceNum'&&key==='tax')return 'tax';
    return '';
  },
  _checkNum(fid,kind){
    const el=document.getElementById('df-'+fid),h=document.getElementById('df-'+fid+'-hint');
    if(!el||!h||typeof IdCheck==='undefined')return;
    const cc=IdCheck.resolveCountry((document.getElementById('df-issuingCountry')||{}).value||'');
    const r=IdCheck.check(cc,kind,el.value);
    h.textContent=r.ok===false?'⚠︎ '+r.msg:(r.ok&&r.label&&kind!=='passport'?'✓ Valid '+r.label+' format':'');
    h.style.color=r.ok===false?'var(--warn)':'var(--ok)';
  },
  buildForm(schema,d={}){
    return schema.fields.map(f=>{
      const val=d[f.id]||'';
      const ck=this._checkKind(schema,f.id);
      if(ck)return `<div class="fg"><label class="fl" for="df-${f.id}">${f.label}</label><input class="inp" id="df-${f.id}" value="${escAttr(val)}" placeholder="${f.ph||''}" dir="ltr" autocapitalize="characters" autocomplete="off" spellcheck="false" data-act-input="DocsModule._checkNum('${f.id}','${ck}')"><div class="vc-ix-221" id="df-${f.id}-hint" aria-live="polite"></div></div>`;
      if(f.multi)return `<div class="fg"><label class="fl">${f.label}</label><textarea class="inp" id="df-${f.id}" rows="3" placeholder="${f.ph||''}">${escAttr(val)}</textarea></div>`;
      if(f.type==='date')return `<div class="fg"><label class="fl">${f.label}</label><input class="inp" id="df-${f.id}" type="date" value="${escAttr(val)}"></div>`;
      if(f.list)return `<div class="fg"><label class="fl">${f.label}</label><datalist id="dl-${f.id}">${f.list.split(',').map(o=>`<option>${o}</option>`).join('')}</datalist><input class="inp" id="df-${f.id}" list="dl-${f.id}" value="${escAttr(val)}" placeholder="${f.ph||''}"></div>`;
      return `<div class="fg"><label class="fl">${f.label}</label><input class="inp" id="df-${f.id}" value="${escAttr(val)}" placeholder="${f.ph||''}"></div>`;
    }).join('');
  },
  _smartToSchemaType(t){
    const m={cnic:'nic',driving_licence:'driving_license',ntn:'tax',emirates_id:'nic',vaccination:'medical'};
    return m[t]||t;
  },
  _pendingOwnerId: null,
  openAdd(prefill={}){
    DocsModule._pendingOwnerId = prefill.ownerId || null;
    const title = (prefill.ownerName||prefill._ownerName) ? `Add Document — ${escHtml(prefill.ownerName||prefill._ownerName)}` : 'Add Document';
    const smartNames=(SMART_DB.documents||[]).map(d=>`<option value="${escAttr(d.name)}">`).join('');
    Modal.open(title,`
    <div class="fg"><label class="fl">Document Type *</label>
      <datalist id="docTypeDL2">${DOC_TYPES.map(t=>`<option value="${escAttr(DOC_SCHEMAS[t].label)}">`).join('')}${smartNames}</datalist>
      <input class="inp" id="doc-type-sel" list="docTypeDL2" placeholder="Passport, ID card, Visa, Insurance…" data-act-input="DocsModule.onTypeChange(this.value)" autocomplete="off">
    </div>
    <div id="doc-dynamic-fields"></div>
    <div id="doc-photo-area"></div>
    <div class="fg"><label class="fl">Notes</label><textarea class="inp" id="df-notes" rows="2" placeholder="Any additional details..."></textarea></div>
    <div class="fg"><label class="fl">Tags</label>${U.tags([])}`,
    `<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-p" data-act="DocsModule.save()">Save</button>`);
  },
  onTypeChange(val){
    if(!val.trim()){document.getElementById('doc-dynamic-fields').innerHTML='';document.getElementById('doc-photo-area').innerHTML='';return;}
    const smartDoc=(SMART_DB.documents||[]).find(d=>
      d.name.toLowerCase().includes(val.toLowerCase())||
      val.toLowerCase().includes(d.name.toLowerCase().split(' ').slice(-1)[0])
    );
    const key=smartDoc
      ?this._smartToSchemaType(smartDoc.type)
      :Object.keys(DOC_SCHEMAS).find(k=>
          DOC_SCHEMAS[k].label.toLowerCase()===val.toLowerCase()||
          k===val.toLowerCase().replace(/[\s-]+/g,'_')
        );
    const schema=key?DOC_SCHEMAS[key]:null;
    const el=document.getElementById('doc-dynamic-fields');
    if(el&&schema){
      el.innerHTML=this.buildForm(schema);
      if(smartDoc){
        setTimeout(()=>{
          const numEl=document.getElementById('df-docNumber');
          if(numEl&&smartDoc.numberFormat){numEl.placeholder=smartDoc.numberFormat+' (format hint)';numEl.title='Format: '+smartDoc.numberFormat;}
          if(smartDoc.hasExpiry===false){const expEl=document.getElementById('df-expiryDate');if(expEl){const fg=expEl.closest('.fg');if(fg)fg.style.display='none';}}
        },30);
      }
    } else if(el){el.innerHTML='';}
    // Show photo capture buttons
    this._buildPhotoArea(key||'other',val);
  },
  _buildPhotoArea(docType,rawVal){
    const area=document.getElementById('doc-photo-area');
    if(!area)return;
    const needsBack=this._needsFrontBack(docType,rawVal);
    area.innerHTML='<div class="vc-ix-110">'
      +'<div><button type="button" class="btn btn-g btn-sm vc-ix-42" data-act="DocsModule._capturePhoto(\'front\')">'+(needsBack?'Front':'Capture')+'</button><div class="vc-ix-27" id="doc-photo-front"></div></div>'
      +(needsBack?'<div><button type="button" class="btn btn-g btn-sm vc-ix-42" data-act="DocsModule._capturePhoto(\'back\')">Back</button><div class="vc-ix-27" id="doc-photo-back"></div></div>':'')
      +'</div>';
  },
  _capturePhoto(targetId){
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:2001;background:'+VCBrand.h_000+';display:flex;flex-direction:column;align-items:center;justify-content:center;';
    overlay.innerHTML=[
      '<video id="_docVid" autoplay playsinline style="width:100%;max-width:400px;border-radius:12px;display:block"></video>',
      '<canvas id="_docCanvas" style="display:none"></canvas>',
      '<div class="vc-ix-194" id="_docStatus">Position document in frame then tap Capture</div>',
      '<div class="vc-ix-195">',
      '<button class="vc-ix-196" type="button" data-act="DocsModule._doPhotoCapture(\''+targetId+'\')">Capture</button>',
      '<button class="vc-ix-197" type="button" data-act="DocsModule._stopPhoto()">Cancel</button>',
      '</div>'
    ].join('');
    document.body.appendChild(overlay);
    DocsModule._photoOverlay=overlay;
    navigator.mediaDevices&&navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(function(stream){
      const vid=document.getElementById('_docVid');if(!vid)return;
      vid.srcObject=stream;DocsModule._photoStream=stream;
    }).catch(function(){overlay.remove();Toast.show('Camera not available','warning');});
  },
  _stopPhoto(){
    if(DocsModule._photoStream)DocsModule._photoStream.getTracks().forEach(function(t){t.stop();});
    if(DocsModule._photoOverlay)DocsModule._photoOverlay.remove();
  },
  _doPhotoCapture(targetId){
    const vid=document.getElementById('_docVid');
    const canvas=document.getElementById('_docCanvas');
    const statusEl=document.getElementById('_docStatus');
    if(!vid||!vid.videoWidth||!canvas)return;
    canvas.width=vid.videoWidth;canvas.height=vid.videoHeight;
    canvas.getContext('2d').drawImage(vid,0,0);
    let quality=0.6;
    let dataUrl=canvas.toDataURL('image/jpeg',quality);
    while(dataUrl.length>270000&&quality>0.2){quality-=0.1;dataUrl=canvas.toDataURL('image/jpeg',quality);}
    DocsModule._stopPhoto();
    const base64=dataUrl.split(',')[1];
    const thumbId='doc-photo-'+targetId;
    const thumbEl=document.getElementById(thumbId);
    if(thumbEl){
      thumbEl.innerHTML='<img class="vc-ix-41" src="'+dataUrl+'" alt="Document photo" data-act="DocsModule._viewPhotoB64(\''+targetId+'\')" title="Tap to view">';
      thumbEl.dataset.photo=base64;
    }
    Toast.show('Photo saved — fill in the document details below','info',2000);
  },
  _fillFromOCR(data){
    const hi='outline:2px solid var(--info);outline-offset:2px';
    const _set=function(id,val){if(!val)return;const el=document.getElementById(id);if(el){el.value=val;el.style.cssText+=hi;}};
    _set('df-docNumber',data.docNumber);
    _set('df-holderName',data.name||data.holderName);
    _set('df-issuingCountry',data.issuingCountry);
    if(data.dob){const el=document.getElementById('df-dob');if(el){try{const d=new Date(data.dob);if(!isNaN(d))el.value=d.toISOString().split('T')[0];}catch(e){el.value=data.dob;}el.style.cssText+=hi;}}
    if(data.expiry){const el=document.getElementById('df-expiryDate');if(el){try{const d=new Date(data.expiry);if(!isNaN(d))el.value=d.toISOString().split('T')[0];}catch(e){el.value=data.expiry;}el.style.cssText+=hi;}}
    Toast.show('Fields pre-filled from photo','success',3000);
  },
  _viewPhotoB64(targetId){
    const el=document.getElementById('doc-photo-'+targetId);
    const b64=el&&el.dataset&&el.dataset.photo;
    if(!b64)return;
    const v=document.createElement('div');
    v.style.cssText='position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;cursor:pointer';
    v.onclick=function(){v.remove();};
    v.innerHTML='<img class="vc-ix-81" src="data:image/jpeg;base64,'+b64+'" alt="Document photo">';
    document.body.appendChild(v);
  },
  save(editId=null){
    const typeRaw=document.getElementById('doc-type-sel')?.value||'other';
    const docType=Object.keys(DOC_SCHEMAS).find(k=>DOC_SCHEMAS[k].label.toLowerCase()===typeRaw.toLowerCase()||k===typeRaw.toLowerCase().replace(/\s+/g,'_'))||'other';
    const schema=DOC_SCHEMAS[docType];
    const g=id=>{const e=document.getElementById('df-'+id);return e?e.value.trim():''};
    const frontEl=document.getElementById('doc-photo-front');
    const backEl=document.getElementById('doc-photo-back');
    const prev=editId?(S.documents||[]).find(x=>x.id===editId):null;
    const frontPhoto=(frontEl&&frontEl.dataset&&frontEl.dataset.photo)||prev&&prev.frontPhoto||'';
    const backPhoto=(backEl&&backEl.dataset&&backEl.dataset.photo)||prev&&prev.backPhoto||'';
    const _oid = editId ? ((S.documents||[]).find(x=>x.id===editId)?.ownerId||'self') : (DocsModule._pendingOwnerId||'self');
    if (!editId) DocsModule._pendingOwnerId = null;
    const data={id:editId||U.id(),docType,frontPhoto,backPhoto,ownerId:_oid,country:U.homeCC(),updatedAt:new Date().toISOString(),createdAt:editId?(S.documents||[]).find(x=>x.id===editId)?.createdAt:new Date().toISOString(),notes:g('notes'),tags:U.getTags()};
    schema.fields.forEach(f=>{data[f.id]=g(f.id);});
    if(!S.documents)S.documents=[];
    if(editId)S.documents=S.documents.map(x=>x.id===editId?data:x);else S.documents.push(data);
    const _dPhotoBytes=(S.documents).reduce((a,d)=>a+(d.frontPhoto||'').length+(d.backPhoto||'').length,0)/1.37;
    if(_dPhotoBytes>10*1024*1024)Toast.show('Storage is getting large. Consider removing old photos.','warning',5000);
    Activity.log((editId?'Edited':'Added')+' document',schema.label);Store.save();Modal.close();this.render();
    Toast.show((editId?'Updated':'Added')+': '+schema.label,'success');
  },
  edit(id){
    if(!S.documents)return;
    const d=S.documents.find(x=>x.id===id);if(!d)return;
    const schema=DOC_SCHEMAS[d.docType]||DOC_SCHEMAS.other;
    const needsBack=this._needsFrontBack(d.docType,'');
    const photoHtml='<div id="doc-photo-area"><div class="vc-ix-110">'
      +'<div><button type="button" class="btn btn-g btn-sm vc-ix-42" data-act="DocsModule._capturePhoto(\'front\')">'+(needsBack?'Front':'Capture')+'</button><div class="vc-ix-27" id="doc-photo-front">'+(d.frontPhoto?'<img class="vc-ix-41" src="data:image/jpeg;base64,'+d.frontPhoto+'" alt="Document front" data-act="DocsModule._viewPhotoB64(\'front\')" title="Tap to view">':'')+'</div></div>'
      +(needsBack?'<div><button type="button" class="btn btn-g btn-sm vc-ix-42" data-act="DocsModule._capturePhoto(\'back\')">Back</button><div class="vc-ix-27" id="doc-photo-back">'+(d.backPhoto?'<img class="vc-ix-41" src="data:image/jpeg;base64,'+d.backPhoto+'" alt="Document back" data-act="DocsModule._viewPhotoB64(\'back\')" title="Tap to view">':'')+'</div></div>':'')
      +'</div></div>';
    Modal.open('Edit '+schema.label,`
    <div class="fg"><label class="fl">Document Type</label><input class="inp" id="doc-type-sel" value="${escAttr(schema.label)}" readonly style="opacity:.7"></div>
    ${this.buildForm(schema,d)}
    ${photoHtml}
    <div class="fg"><label class="fl">Notes</label><textarea class="inp" id="df-notes" rows="2">${escAttr(d.notes||'')}</textarea></div>
    <div class="fg"><label class="fl">Tags</label>${U.tags(d.tags||[])}`,
    `<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-d btn-sm" data-act="DocsModule.del('${U.actId(id)}',true)">Delete</button><button type="button" class="btn btn-p" data-act="DocsModule.save('${U.actId(id)}')">Update</button>`);
    // Restore saved photo data attributes for save() to read
    setTimeout(function(){
      if(d.frontPhoto){const f=document.getElementById('doc-photo-front');if(f)f.dataset.photo=d.frontPhoto;}
      if(d.backPhoto){const b=document.getElementById('doc-photo-back');if(b)b.dataset.photo=d.backPhoto;}
    },80);
  },
  openDetail(id){
    if(!S.documents)return;
    const d=S.documents.find(x=>x.id===id);if(!d)return;
    const schema=DOC_SCHEMAS[d.docType]||DOC_SCHEMAS.other;
    let photoHtml='';
    if(d.frontPhoto||d.backPhoto){
      photoHtml='<div class="vc-ix-203">'
        +(d.frontPhoto?'<div><div class="vc-ix-82">Front</div><img class="vc-ix-205" src="data:image/jpeg;base64,'+d.frontPhoto+'" alt="Document front" data-act="DocsModule._openPhotoFull(\''+d.frontPhoto+'\')"></div>':'')
        +(d.backPhoto?'<div><div class="vc-ix-82">Back</div><img class="vc-ix-205" src="data:image/jpeg;base64,'+d.backPhoto+'" alt="Document back" data-act="DocsModule._openPhotoFull(\''+d.backPhoto+'\')"></div>':'')
        +'</div>';
    }
    const rows=schema.fields.map(f=>{const v=d[f.id];return v?U.drRow(f.label,v):''}).filter(Boolean).join('');
    Modal.open(schema.ic+' '+schema.label,'<div>'+rows+(d.notes?U.drRow('Notes',d.notes):'')+'</div>'+photoHtml,
      `<button type="button" class="btn btn-g" data-act="Modal.close()">Close</button>`+
      `<button type="button" class="btn btn-g" data-act="DocsModule.exportPdf('${U.actId(id)}')">Export PDF</button>`+
      `<button type="button" class="btn btn-p" data-act="DocsModule.edit('${U.actId(id)}');Modal.close()">Edit</button>`);
  },
  _openPhotoFull(base64){
    const v=document.createElement('div');
    v.style.cssText='position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;cursor:pointer';
    v.onclick=function(){v.remove();};
    v.innerHTML='<img class="vc-ix-81" src="data:image/jpeg;base64,'+base64+'" alt="Document photo">';
    document.body.appendChild(v);
  },
  pin(id){if(!S.documents)return;const d=S.documents.find(x=>x.id===id);if(d){d.pinned=!d.pinned;Store.save();this.render();}},
  async del(id,fromModal=false){
    if(!await window.__vos_confirm('Delete this document?'))return;
    if(!S.documents)return;
    const d=S.documents.find(x=>x.id===id);
    S.documents=S.documents.filter(x=>x.id!==id);
    Activity.log('Deleted document',d?.docType);Store.save();if(fromModal)Modal.close();this.render();
  },

  // —— PDF export (print → Save as PDF; no network, no deps) ——
  _esc(s){
    if(typeof escHtml==='function')return escHtml(String(s==null?'':s));
    return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  },
  _fmtDate(v){
    if(!v)return '—';
    const d=new Date(v);
    if(isNaN(d.getTime()))return this._esc(v);
    return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  },
  _ownerLabel(ownerId){
    if(!ownerId)return '';
    try{
      if(typeof Family!=='undefined'&&Family.members){
        const m=(Family.members()||[]).find(x=>x.id===ownerId);
        if(m&&m.name)return m.name;
      }
    }catch(e){}
    return '';
  },
  buildPdfHtml(docs){
    const list=(docs||[]).filter(Boolean);
    const vaultName=(S.user&&S.user.name)||'My Vault';
    const now=new Date();
    const dateStr=now.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
    const timeStr=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
    const title=list.length===1
      ?('VaultCap — '+(DOC_SCHEMAS[list[0].docType]||DOC_SCHEMAS.other).label)
      :('VaultCap — Documents ('+list.length+')');
    const css=
      '*{box-sizing:border-box;margin:0;padding:0}'+
      'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:'+VCBrand.h_111+';background:'+VCBrand.h_fff+'}'+
      '.page{max-width:800px;margin:0 auto;padding:28px 32px 40px}'+
      '.no-print{display:flex;gap:10px;justify-content:center;margin:0 0 20px;flex-wrap:wrap}'+
      '.btn-print{background:'+VCBrand.h_0a1220+';color:'+VCBrand.h_fff+';border:none;padding:12px 28px;border-radius:8px;font-size:0.875rem;font-weight:700;cursor:pointer;min-height:44px}'+
      '.btn-close{background:'+VCBrand.h_f1f3f5+';border:none;padding:12px 20px;border-radius:8px;cursor:pointer;font-size:0.875rem;min-height:44px}'+
      '.header{background:'+VCBrand.h_0a1220+';color:'+VCBrand.h_fff+';padding:26px 28px;border-radius:12px;margin-bottom:22px}'+
      '.header .brand{font-size:0.6875rem;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-bottom:6px}'+
      '.header h1{font-size:1.375rem;font-weight:800;margin-bottom:6px}'+
      '.header .sub{font-size:0.8125rem;opacity:.75;line-height:1.45}'+
      '.doc{border:1px solid #e8eaed;border-radius:12px;padding:20px;margin-bottom:22px;page-break-inside:avoid}'+
      '.doc h2{font-size:1rem;font-weight:800;margin-bottom:4px}'+
      '.doc .meta{font-size:0.75rem;color:'+VCBrand.h_666+';margin-bottom:14px}'+
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin-bottom:14px}'+
      '.field .lbl{font-size:0.6875rem;text-transform:uppercase;letter-spacing:.05em;color:'+VCBrand.h_888+';margin-bottom:2px}'+
      '.field .val{font-size:0.8125rem;font-weight:600;color:'+VCBrand.h_111+';word-break:break-word}'+
      '.photos{display:flex;flex-direction:column;gap:14px;margin-top:8px}'+
      '.photo-block{page-break-inside:avoid}'+
      '.photo-block .cap{font-size:0.6875rem;color:'+VCBrand.h_666+';margin-bottom:6px;font-weight:700}'+
      '.photo-block img{width:100%;max-height:420px;object-fit:contain;border:1px solid #eee;border-radius:8px;background:'+VCBrand.h_fafafa+'}'+
      '.footer{text-align:center;font-size:0.6875rem;color:'+VCBrand.h_999+';margin-top:28px;padding-top:14px;border-top:1px solid #eee;line-height:1.5}'+
      '@media print{.no-print{display:none!important}.page{padding:12px}.doc{break-inside:avoid}}'+
      '@media (max-width:560px){.grid{grid-template-columns:1fr}}';
    const sections=list.map((d,i)=>{
      const schema=DOC_SCHEMAS[d.docType]||DOC_SCHEMAS.other;
      const fields=(schema.fields||[]).map(f=>{
        const v=d[f.id];
        if(v==null||v==='')return '';
        const display=f.type==='date'?this._fmtDate(v):this._esc(v);
        return '<div class="field"><div class="lbl">'+this._esc(f.label)+'</div><div class="val">'+display+'</div></div>';
      }).filter(Boolean).join('');
      const owner=this._ownerLabel(d.ownerId);
      const extra=[
        owner?'<div class="field"><div class="lbl">Family member</div><div class="val">'+this._esc(owner)+'</div></div>':'',
        d.notes?'<div class="field vc-ix-206"><div class="lbl">Notes</div><div class="val">'+this._esc(d.notes)+'</div></div>':'',
        (d.tags&&d.tags.length)?'<div class="field vc-ix-206"><div class="lbl">Tags</div><div class="val">'+this._esc(d.tags.join(', '))+'</div></div>':''
      ].join('');
      let photos='';
      if(d.frontPhoto||d.backPhoto){
        photos='<div class="photos">'+
          (d.frontPhoto?'<div class="photo-block"><div class="cap">Front</div><img src="data:image/jpeg;base64,'+d.frontPhoto+'" alt="Front of '+this._esc(schema.label)+'"></div>':'')+
          (d.backPhoto?'<div class="photo-block"><div class="cap">Back</div><img src="data:image/jpeg;base64,'+d.backPhoto+'" alt="Back of '+this._esc(schema.label)+'"></div>':'')+
          '</div>';
      }else{
        photos='<div class="meta vc-ix-52">No photos attached — metadata only.</div>';
      }
      return '<section class="doc" id="doc-'+(i+1)+'">'+
        '<h2>'+this._esc(schema.label)+(d.docSubType?' — '+this._esc(d.docSubType):'')+'</h2>'+
        '<div class="meta">'+(d.holderName?this._esc(d.holderName)+' · ':'')+(d.issuingCountry?this._esc(d.issuingCountry)+' · ':'')+'Document '+(i+1)+' of '+list.length+'</div>'+
        '<div class="grid">'+fields+extra+'</div>'+
        photos+
        '</section>';
    }).join('');
    return '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+this._esc(title)+'</title><style>'+css+'</style></head><body><div class="page">'+
      '<div class="no-print"><button type="button" class="btn-print" onclick="window.print()">Print / Save PDF</button><button type="button" class="btn-close" onclick="window.close()">Close</button></div>'+
      '<header class="header"><div class="brand">VaultCap</div><h1>'+(list.length===1?'Document pack':'Document pack · '+list.length+' items')+'</h1>'+
      '<div class="sub">'+this._esc(vaultName)+' · Generated '+dateStr+' at '+timeStr+'<br>Private · Generated on this device · Not uploaded</div></header>'+
      sections+
      '<div class="footer">VaultCap · Capricorn Systems<br>Handle printed copies carefully — they may contain identity documents.</div>'+
      '</div></body></html>';
  },
  _openPdfWindow(html){
    if(printReport(html,'VaultCap Documents'))return null;
    const w=window.open('','_blank');
    if(!w){
      if(typeof Toast!=='undefined')Toast.show('Allow pop-ups to export PDF','warn');
      return null;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    return w;
  },
  exportPdf(id){
    const d=(S.documents||[]).find(x=>x.id===id);
    if(!d){if(typeof Toast!=='undefined')Toast.show('Document not found','warn');return;}
    this._openPdfWindow(this.buildPdfHtml([d]));
    try{if(typeof Activity!=='undefined')Activity.log('Exported document PDF',d.docType);}catch(e){}
  },
  exportVisiblePdf(){
    const docs=this._filteredDocs();
    if(!docs.length){if(typeof Toast!=='undefined')Toast.show('No documents to export','warn');return;}
    this._openPdfWindow(this.buildPdfHtml(docs));
    try{if(typeof Activity!=='undefined')Activity.log('Exported documents PDF',String(docs.length));}catch(e){}
  },
  exportSelectedPdf(){
    const ids=Object.keys(this.selected);
    const docs=ids.map(id=>(S.documents||[]).find(x=>x.id===id)).filter(Boolean);
    if(!docs.length){if(typeof Toast!=='undefined')Toast.show('Select at least one document','warn');return;}
    this._openPdfWindow(this.buildPdfHtml(docs));
    try{if(typeof Activity!=='undefined')Activity.log('Exported selected documents PDF',String(docs.length));}catch(e){}
  }
};
window.DocsModule = DocsModule;
