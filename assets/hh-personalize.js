/* Hero House Books: turns each product's order fields into taps where it can.
   Short choice lists and small number ranges become buttons; names stay short text boxes. */
(function () {
  function build(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    var data = {};
    try { data = JSON.parse(document.getElementById('hh-fields').textContent); } catch (e) { return; }
    var fields = data[root.dataset.handle];
    var box = root.querySelector('.hh-pz__fields');
    if (!fields || !fields.length) { root.hidden = true; return; }
    var form = root.dataset.form;
    fields.forEach(function (f, i) {
      var id = 'hh-' + root.dataset.handle + '-' + i;
      var wrap = document.createElement('div');
      wrap.className = 'hh-pz__field';
      var name = 'properties[' + f.label + ']';
      var choices = f.opts ? f.opts.slice() : null;
      if (!choices && f.min != null && f.max - f.min <= 15) {
        choices = [];
        for (var n = f.min; n <= f.max; n++) choices.push(String(n));
      }
      if (choices) {
        var lab = document.createElement('p');
        lab.className = 'hh-pz__label';
        lab.id = id + '-l';
        lab.textContent = f.label;
        var set = document.createElement('div');
        set.className = 'hh-pz__taps' + (choices.length > 6 ? ' hh-pz__taps--small' : '');
        set.setAttribute('role', 'group');
        set.setAttribute('aria-labelledby', lab.id);
        var hidden = document.createElement('input');
        hidden.type = 'text';
        hidden.className = 'hh-pz__hidden';
        hidden.name = name;
        hidden.required = true;
        hidden.tabIndex = -1;
        hidden.setAttribute('aria-hidden', 'true');
        hidden.setAttribute('form', form);
        var start = f.def != null ? String(f.def) : (f.opts ? f.opts[0] : '');
        var note = document.createElement('p');
        note.className = 'hh-pz__note';
        note.style.marginTop = '.8rem';
        note.setAttribute('role', 'status');
        var showNote = function (c) {
          note.textContent = (f.notes && f.notes[c]) || '';
          note.hidden = !note.textContent;
        };
        showNote(start);
        choices.forEach(function (c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'hh-pz__tap';
          b.textContent = c;
          b.setAttribute('aria-pressed', c === start ? 'true' : 'false');
          if (c === start) hidden.value = c;
          b.addEventListener('click', function () {
            set.querySelectorAll('.hh-pz__tap').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            b.setAttribute('aria-pressed', 'true');
            hidden.value = c;
            showNote(c);
          });
          set.appendChild(b);
        });
        wrap.appendChild(lab);
        wrap.appendChild(set);
        wrap.appendChild(hidden);
        if (f.notes) wrap.appendChild(note);
      } else {
        var l = document.createElement('label');
        l.className = 'hh-pz__label';
        l.htmlFor = id;
        l.textContent = f.label;
        var inp = document.createElement('input');
        inp.className = 'hh-pz__input';
        inp.id = id;
        inp.name = name;
        inp.required = true;
        inp.setAttribute('form', form);
        if (f.min != null) {
          inp.type = 'number';
          inp.inputMode = 'numeric';
          inp.min = f.min;
          inp.max = f.max;
          inp.value = f.def;
        } else {
          inp.type = 'text';
          inp.maxLength = 40;
          inp.autocomplete = 'off';
          if (f.ph) inp.placeholder = f.ph;
        }
        wrap.appendChild(l);
        wrap.appendChild(inp);
      }
      box.appendChild(wrap);
    });
  }
  function all() { document.querySelectorAll('.hh-pz').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  document.addEventListener('shopify:section:load', all);
})();
