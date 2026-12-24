const Loans = {
  _friendName: '',

  addFriend(btnEl) {
    const name = this._friendName;
    if (!name) return;
    if (!(S.friends || []).some(f => f.name === name)) {
      S.friends = S.friends || [];
      S.friends.push({ id: U.id(), name, createdAt: new Date().toISOString() });
      Store.save();
      Toast.show(`${name} added to Friends`, 'success');
    }
    if (btnEl) btnEl.closest('.toast')?.remove();
    this._friendName = '';
  },

  render() {
    const el = document.getElementById('loanItems');
    if (!el) return;

    const all = S.loans || [];
    const now = new Date();
    const msPerDay = 86400000;

    const borrowed = all.filter(l => l.type === 'borrowed');
    const lent     = all.filter(l => l.type === 'lent');

    const sumLoansPKR = (loans) => loans
      .filter(l => l.status !== 'Settled')
      .reduce((a, l) => a + (typeof CurrencyEngine !== 'undefined'
        ? CurrencyEngine.toBase(CurrencyEngine.loanRemaining(l), l.currency || 'PKR')
        : (l.amount || 0)), 0);
    const userCur = S.user?.currency || 'PKR';
    const fmtSum = (pkr) => typeof U.fmtCur === 'function' ? U.fmtCur(pkr, userCur) : U.fmt(Math.round(pkr));
    const totalOwe  = sumLoansPKR(borrowed);
    const totalOwed = sumLoansPKR(lent);

    const sm = document.getElementById('loanSummary');
    if (sm) {
      sm.innerHTML = all.length ? `<dl class="lg-defs"><div><dt>Owed to you</dt><dd class="sens">${fmtSum(totalOwed)}</dd></div><div><dt>You owe</dt><dd class="sens">${fmtSum(totalOwe)}</dd></div></dl>` : '';
    }

    const renderCard = l => {
      const dueDate = l.dueDate ? new Date(l.dueDate) : null;
      const overdue = l.status === 'Active' && dueDate && dueDate < now;
      const daysOverdue = overdue ? Math.round((now - dueDate) / msPerDay) : 0;
      const daysUntilDue = dueDate && !overdue && l.status === 'Active' ? Math.round((dueDate - now) / msPerDay) : null;
      const soonDue = daysUntilDue !== null && daysUntilDue <= 7;

      const status  = l.status === 'Settled' ? 'Settled' : overdue ? 'Overdue' : 'Active';
      const badge   = { Active: 'b-ok', Overdue: 'b-err', Settled: 'b-muted' }[status] || 'b-muted';

      let duePart = '';
      if (l.status !== 'Settled' && dueDate) {
        if (overdue) {
          duePart = `<span class="badge b-err">${daysOverdue} day${daysOverdue !== 1 ? 's' : ''} overdue</span>`;
        } else if (soonDue) {
          duePart = `<span class="badge b-warn">Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}</span>`;
        } else {
          duePart = `<span class="badge b-warn">Due ${Ledger.day(l.dueDate)}</span>`;
        }
      } else if (l.status === 'Settled') {
        duePart = `<span class="badge b-muted">Settled</span>`;
      }

      const payments = l.payments || [];
      const paid = payments.reduce((a, p) => a + (p.amount || 0), 0);
      const remaining = Math.max(0, (l.amount || 0) - paid);
      const hasPaid = paid > 0;
      const cur = l.currency || userCur;

      const settle  = status !== 'Settled'
        ? `${U.icb('target',{onclick:`Loans.settle('${U.actId(l.id)}')`,ariaLabel:'Mark settled',title:'Mark settled'})}`
        : '';
      const payBtn = status !== 'Settled'
        ? `${U.icb('banknote',{onclick:`Loans.recordPayment('${U.actId(l.id)}')`,ariaLabel:'Record payment',title:'Record payment'})}`
        : '';

      return `<div class="entry" data-id="${escAttr(U.actId(l.id))}">
        <div class="entry-main">
          <div class="entry-ic">${VC.icon(l.type === 'lent' ? 'arrow-right' : 'undo', 18)}</div>
          <div class="entry-body">
            <div class="entry-name">${escHtml(l.person || 'Unknown')}</div>
            <div class="entry-sub">${l.date ? Ledger.day(l.date) : ''}</div>
            <div class="entry-meta">
              ${status === 'Active' && dueDate || status === 'Settled' || status === 'Overdue' ? '' : `<span class="badge ${badge}">${status}</span>`}
              ${duePart}
              ${(l.tags||[]).slice(0,2).map(t=>`<span class="badge b-muted">${escHtml(t)}</span>`).join('')}
            </div>
            ${hasPaid ? `<div class="entry-sub">Paid <span class="sens">${escHtml(U.money(paid, cur))}</span> of <span class="sens">${escHtml(U.money(l.amount, cur))}</span></div>` : ''}
          </div>
          ${Ledger.amt(status === 'Settled' ? l.amount : remaining, cur, hasPaid && status !== 'Settled' ? 'remaining' : undefined)}
          <div class="entry-acts">${payBtn}${settle}${U.actsEditDel('Loans', l.id)}</div>
        </div>
        ${l.notes ? `<div class="entry-note">${escHtml(l.notes)}</div>` : ''}
      </div>`;
    };

    const renderSection = (loans, kind) => {
      const overdue  = loans.filter(l => l.status === 'Active' && l.dueDate && new Date(l.dueDate) < now);
      const active   = loans.filter(l => l.status === 'Active' && !(l.dueDate && new Date(l.dueDate) < now));
      const settled  = loans.filter(l => l.status === 'Settled');
      const liveAll  = [...overdue, ...active];
      const title    = kind === 'borrowed' ? 'You owe' : 'Owed to you';

      let html = `<section class="lg-sec"><div class="lg-sec__h"><h2>${title}</h2><button type="button" class="lg-link" data-act="Loans.openAdd('${kind}')">Add</button></div>`;

      if (liveAll.length === 0 && settled.length === 0) {
        html += `<p class="lg-none">${kind === 'borrowed' ? 'You owe nothing.' : 'Nobody owes you anything.'}</p>`;
      } else {
        html += liveAll.map(renderCard).join('');
        if (settled.length > 0) {
          html += `<details class="lg-more-rows"><summary>Settled, ${settled.length}<i class="lg-chev lg-chev--d" aria-hidden="true"></i></summary>${settled.map(renderCard).join('')}</details>`;
        }
      }
      return html + '</section>';
    };

    el.innerHTML = all.length ? renderSection(borrowed, 'borrowed') + renderSection(lent, 'lent')
      : `<div class="empty-ios"><div class="ei-ic">${VC.icon('handshake', 32)}</div><div class="ei-title">No loans yet</div><div class="ei-sub">Keep track of what you owe and what others owe you, with due dates and part payments.</div><button type="button" class="btn btn-p" data-act="Loans.openAdd()">+ Add Loan</button></div>`;
    initSwipeDelete(el);
  },

  openAdd(type = 'borrowed') {
    const title = type === 'borrowed' ? 'I Owe (Borrowed)' : 'They Owe Me (Lent)';
    Modal.open(title, this.form({ type }), `<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-p" data-act="Loans.save()">Save</button>`);
    setTimeout(() => {
      const cur = document.getElementById('lf-cur');
      if (cur) cur.value = S.user.currency || 'PKR';
      const amtEl = document.getElementById('lf-amt');
      if (amtEl) U.numInput(amtEl, S.user.currency || 'PKR');
    }, 60);
  },

  form(l = {}) {
    const friendOpts = (S.friends || []).map(f => `<option value="${escAttr(f.name)}">`).join('');
    const today = new Date().toISOString().split('T')[0];
    const type  = l.type || 'borrowed';
    return `<datalist id="loanFriendsDL">${friendOpts}</datalist>
    <input type="hidden" id="lf-type" value="${escAttr(type)}">
    <div class="fg"><label class="fl">Person *</label><input class="inp" id="lf-person" value="${escAttr(l.person || '')}" list="loanFriendsDL" placeholder="Who did you borrow from / lend to?"></div>
    <div class="fr"><div class="fg"><label class="fl">Amount *</label><input class="inp num-inp" id="lf-amt" type="text" inputmode="decimal" pattern="[0-9,\\.]*" value="${escAttr(l.amount || '')}" placeholder="0"></div><div class="fg"><label class="fl">Currency</label><select class="inp" id="lf-cur">${U.currencies()}</select></div></div>
    <div class="fr"><div class="fg"><label class="fl">Date</label><input class="inp" id="lf-date" type="date" value="${escAttr(l.date || today)}"></div><div class="fg"><label class="fl">Due Date (optional)</label><input class="inp" id="lf-due" type="date" value="${escAttr(l.dueDate || '')}"></div></div>
    <div class="fg"><label class="fl">Notes (optional)</label><textarea class="inp" id="lf-notes" rows="2">${escAttr(l.notes || '')}</textarea></div>
    <div class="fg"><label class="fl">Tags</label>${U.tags(l.tags||[])}</div>`;
  },

  save(editId = null) {
    const person  = document.getElementById('lf-person').value.trim();
    const rawAmt  = (document.getElementById('lf-amt').value || '').replace(/,/g, '');
    const amt     = parseFloat(rawAmt) || 0;
    if (!person) { Toast.show('Person required', 'warning'); return; }
    if (!amt)    { Toast.show('Enter an amount', 'warning'); return; }
    const type    = document.getElementById('lf-type').value;
    const existing = editId ? (S.loans || []).find(x => x.id === editId) : null;
    const friendMatch = (S.friends || []).find(f => (f.name || '').toLowerCase() === person.toLowerCase());
    const item = {
      id: editId || U.id(), person, type,
      friendId: friendMatch ? friendMatch.id : (existing?.friendId || ''),
      status:   existing?.status || 'Active',
      payments: existing?.payments || [],
      amount:   amt,
      currency: document.getElementById('lf-cur').value,
      date:     document.getElementById('lf-date').value,
      dueDate:  document.getElementById('lf-due').value,
      notes:    document.getElementById('lf-notes').value.trim(),
      tags:     U.getTags(),
      ownerId: 'self',
      country: (S.user && S.user.country) || 'PK',
      updatedAt: new Date().toISOString(),
      createdAt: editId ? existing?.createdAt : new Date().toISOString()
    };
    if (!S.loans) S.loans = [];
    if (editId) S.loans = S.loans.map(x => x.id === editId ? item : x);
    else S.loans.push(item);
    if (typeof autoLink === 'function') autoLink('loan', item);
    Activity.log((editId ? 'Edited' : 'Added') + ' loan', `${type === 'lent' ? 'lent to' : 'borrowed from'} ${person}`);
    Store.save(); Modal.close(); this.render();
    Toast.show(`${editId ? 'Updated' : 'Added'}: ${person}`, 'success');
    if (!editId) {
      const alreadyFriend = (S.friends || []).some(f => f.name === person);
      if (!alreadyFriend) {
        S.friends = S.friends || [];
        const friendId = U.id();
        S.friends.push({ id: friendId, name: person, createdAt: new Date().toISOString() });
        Store.save();
        Toast.show(`${typeof escHtml==='function'?escHtml(person):person} added to Friends. <button type="button" class="cpbtn" data-act="ActHelpers.removeFriendUndo('${friendId}',this)">Undo</button>`, 'info', 5000, true);
      }
      promptAddAnother('Loan', `Loans.openAdd('${type}')`);
    }
  },

  edit(id) {
    const l = (S.loans || []).find(x => x.id === id); if (!l) return;
    Modal.open('Edit Loan', this.form(l), `<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-d btn-sm" data-act="Loans.del('${U.actId(id)}',true)">Delete</button><button type="button" class="btn btn-p" data-act="Loans.save('${U.actId(id)}')">Update</button>`);
    setTimeout(() => {
      const cur = document.getElementById('lf-cur');
      if (cur) cur.value = l.currency || S.user.currency || 'PKR';
      const amtEl = document.getElementById('lf-amt');
      if (amtEl && l.amount) {
        const c = l.currency || S.user.currency || 'PKR';
        amtEl.value = c === 'PKR'
          ? new Intl.NumberFormat('en-IN').format(l.amount)
          : new Intl.NumberFormat('en-US').format(l.amount);
        U.numInput(amtEl, c);
      }
    }, 60);
  },

  recordPayment(id) {
    const l = (S.loans || []).find(x => x.id === id); if (!l) return;
    const payments = l.payments || [];
    const paid = payments.reduce((a, p) => a + (p.amount || 0), 0);
    const remaining = Math.max(0, (l.amount || 0) - paid);
    const cur = l.currency || S.user?.currency || 'PKR';
    Modal.open('Record Payment',
      `<div class="fg"><label class="fl">Amount Paid *</label><input class="inp num-inp" id="lp-amt" type="text" inputmode="decimal" pattern="[0-9,\\.]*" placeholder="0"></div>
      <div class="fg"><label class="fl">Date</label><input class="inp" id="lp-date" type="date" value="${escAttr(new Date().toISOString().split('T')[0])}"></div>
      <div class="fg"><label class="fl">Notes (optional)</label><input class="inp" id="lp-notes" placeholder="Transfer, cash…"></div>
      <div style="background:var(--glass);border-radius:var(--r);padding:10px 12px;font-size:0.75rem;color:var(--text2);margin-top:4px">
        <div>Original: <strong>${cur} ${Math.round(l.amount||0).toLocaleString()}</strong></div>
        <div>Paid so far: <strong>${cur} ${Math.round(paid).toLocaleString()}</strong></div>
        <div>Remaining: <strong class="vc-ix-242">${cur} ${Math.round(remaining).toLocaleString()}</strong></div>
      </div>`,
      `<button type="button" class="btn btn-g" data-act="Modal.close()">Cancel</button><button type="button" class="btn btn-p" data-act="Loans.savePayment('${U.actId(id)}')">Record</button>`
    );
    setTimeout(() => {
      const amtEl = document.getElementById('lp-amt');
      if (amtEl) U.numInput(amtEl, cur);
    }, 60);
  },

  savePayment(id) {
    const rawAmt = (document.getElementById('lp-amt')?.value || '').replace(/,/g, '');
    const amt = parseFloat(rawAmt) || 0;
    if (!amt) { Toast.show('Enter an amount', 'warning'); return; }
    const l = (S.loans || []).find(x => x.id === id); if (!l) return;
    if (!l.payments) l.payments = [];
    l.payments.push({
      amount: amt,
      date: document.getElementById('lp-date')?.value || new Date().toISOString().split('T')[0],
      notes: (document.getElementById('lp-notes')?.value || '').trim(),
      recordedAt: new Date().toISOString()
    });
    const totalPaid = l.payments.reduce((a, p) => a + (p.amount || 0), 0);
    if (totalPaid >= (l.amount || 0)) {
      l.status = 'Settled';
      Toast.show(`Fully paid! Settled with ${l.person}`, 'success');
    } else {
      const remaining = Math.round((l.amount || 0) - totalPaid);
      Toast.show(`Payment recorded. Remaining: ${l.currency || ''} ${remaining.toLocaleString()}`, 'success');
    }
    Activity.log('Recorded payment', l.person);
    Store.save(); Modal.close(); this.render();
  },

  async settle(id) {
    const l = (S.loans || []).find(x => x.id === id); if (!l) return;
    if (!await window.__vos_confirm(`Mark loan with ${l.person} as fully settled?`)) return;
    l.status = 'Settled';
    Activity.log('Settled loan', l.person);
    Store.save(); this.render();
    Toast.show(`Settled with ${l.person}!`, 'success');
  },

  async del(id, fm = false) {
    if (!await window.__vos_confirm('Move to Trash?')) return;
    const l = (S.loans || []).find(x => x.id === id);
    if (l) {
      S.trash = S.trash || [];
      S.trash.push({ id: U.id(), type: 'loans', data: l, deletedAt: new Date().toISOString() });
    }
    S.loans = (S.loans || []).filter(x => x.id !== id);
    Activity.log('Trashed loan', l?.person);
    Store.save(); if (fm) Modal.close(); this.render();
  }
};
