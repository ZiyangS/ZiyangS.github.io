(() => {
  const current = document.querySelector('[data-case]')?.dataset.case;
  if (!current) {
    // Old lecture links and bookmarks pointed to panels on the former case page.
    const destination = {'#step1':'records', '#step2':'evidence', '#step3':'summary',
                         '#step4':'audit', '#controls':'audit'}[location.hash];
    if (destination) location.replace('cases/' + destination + '.html');
    return;
  }
  const el = id => document.getElementById(id);
  const text = (id, value) => { el(id).textContent = value; };
  const answer = (headline, reason) => {
    text('answer', headline);
    text('reason', reason);
  };

  function visit() {
    const time = el('clock').selectedOptions[0].text;
    const hour = Number(el('clock').value);
    const drawn = hour >= 13, posted = hour >= 17;
    const entries = ['Maya arrived at 8:00 AM.'];
    if (drawn) entries.push('A nurse took her blood at 1:00 PM.');
    if (posted) entries.push('The lab posted the result at 5:00 PM.');
    return {time, hour, drawn, posted, record:entries.join(' ')};
  }
  function predict(v) {
    const total = -2 + (v.drawn ? 0.6 : 0) + (v.posted ? 1.2 : 0);
    const percent = (100 / (1 + Math.exp(-total))).toFixed(1) + '%';
    return {total, percent};
  }
  function evidence() {
    const state = el('source').value;
    const note = {
      ok:'Both studies are available.',
      absent:'The second study is missing.',
      old:'A newer study replaced the second one. Check the new findings before using this link.',
      late:'The search took too long. Try again to check the second study.'
    }[state];
    const both = state === 'ok';
    const claim = 'The drug binds to a protein.' + (both ? ' That protein is linked to a disease.' : '');
    return {both, note, claim};
  }
  function records() {
    const v = visit();
    const rows = el('timeline').children;
    for (const [index, first] of [8,13,17].entries()) {
      const available = v.hour >= first;
      rows[index].classList.toggle('later', !available);
      rows[index].querySelector('strong').textContent = available ? 'In the record' : 'Later today';
    }
    if (v.posted) {
      answer('Yes. The nurse can read the result.', 'The lab posted the result at 5:00 PM. The nurse can now discuss it with Maya.');
    } else if (v.drawn) {
      answer('The sample was taken, but the result is not ready.', 'The nurse can see that blood was drawn at 1:00 PM. The lab will post the result at 5:00 PM.');
    } else {
      answer('Maya has arrived. The blood draw is still ahead.', 'At ' + v.time + ', the only entry is her arrival. The nurse will take the sample at 1:00 PM.');
    }
  }
  function prediction() {
    const v = visit();
    const {total, percent} = predict(v);
    text('estimate', percent + ' chance of a review request');
    text('window', 'The prediction covers the time from ' + v.time + ' today to ' + v.time + ' tomorrow.');
    text('inputs', v.record + (v.posted ? '' : v.drawn ? ' The result is still pending.' : ' The sample has not been taken yet.'));
    text('calculation', 'Total = −2' + (v.drawn ? ' + 0.6' : '') + (v.posted ? ' + 1.2' : '') +
      (v.drawn ? ' = ' + total.toFixed(1).replace('-', '−') : '  (no additions yet)'));
    text('conversion', '100 ÷ (1 + exp(' + (-total).toFixed(1) + ')) ≈ ' + percent);
  }
  function studies() {
    const s = evidence();
    el('link').classList.toggle('broken', !s.both);
    el('disease').classList.toggle('later', !s.both);
    text('relation', s.both ? 'linked to' : 'unverified');
    if (s.both) answer('Both links have support.', 'The same protein connects the drug in the first study to the disease in the second.');
    else answer('Only the first link has support.', s.note + ' We can still say the drug binds to the protein.');
  }
  function summary() {
    const v = visit(), s = evidence();
    text('visit', v.record);
    text('chartSource', 'Maya’s chart as of ' + v.time + ' today.');
    text('research', s.claim);
    text('studySource', s.both ? 'The first study identifies the protein. The second links it to the disease.' : 'Only the first study supports this note. ' + s.note);
  }
  function audit() {
    const list = el('trace');
    list.replaceChildren();
    function step(action, result) {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      label.textContent = action;
      row.append(label, document.createTextNode(result));
      list.append(row);
    }
    if (el('scope').value !== 'maya') {
      answer('Stop before opening the chart.', 'The nurse asked about Maya. The selected chart belongs to Sam. Check the patient’s name and select Maya’s chart before trying again.');
      step('Check the name', 'The names do not match. No chart was opened and no prediction or summary was made.');
      return;
    }
    step('Check the name', 'The selected chart belongs to Maya, the patient named in the request.');
    const v = visit();
    step('Read the chart at ' + v.time, v.record);
    step('Estimate a review request', 'The example model gives a ' + predict(v).percent + ' chance that someone will request a chart review by ' + v.time + ' tomorrow.');
    const s = evidence();
    step('Check the studies', s.note);
    step('Report the research separately', s.claim + (s.both ? ' Neither study describes Maya.' : ' Leave out the disease link and ask a person to check the second study.'));
    if (s.both) answer('The chart matches and both studies are available.', 'The assistant can report the visit and the research separately. Only a later record can tell us whether anyone requested a review.');
    else answer('Keep the chart summary. Leave out the disease link.', s.note + ' The first study still shows that the drug binds to the protein.');
  }
  const show = {records, prediction, evidence:studies, summary, audit}[current];
  const form = el('controls');
  form.addEventListener('change', show);
  form.addEventListener('reset', () => queueMicrotask(show));
  window.addEventListener('pageshow', show);
  show();
})();
