window.__EDProgress = (function () {
  'use strict';

  var panel = null;
  var labelEl = null;
  var fillEl = null;
  var ready = false;
  var visible = false;
  var holdCount = 0;
  var currentText = 'Fetching from Google Drive…';
  var currentPercent = -1;

  function bridge() {
    return window.AndroidBridge ||
      (window.parent && window.parent.AndroidBridge) ||
      null;
  }

  function nativeCall(name, args) {
    try {
      var b = bridge();
      if (b && typeof b[name] === 'function') b[name].apply(b, args || []);
    } catch (e) {}
  }

  function applyPercent(percent) {
    if (!fillEl) return;
    var value = Math.max(0, Math.min(100, Number(percent) || 0));
    if (value >= 100) {
      fillEl.style.animation = 'none';
      fillEl.style.width = '100%';
      fillEl.classList.add('ed-fetch-done');
    } else {
      fillEl.style.animation = '';
      fillEl.style.width = Math.max(8, value) + '%';
      fillEl.classList.remove('ed-fetch-done');
    }
  }

  function ensure() {
    if (ready || !document.body) return ready;

    var style = document.createElement('style');
    style.textContent =
      '@keyframes edFetchSlide{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}' +
      '#edFetchProgress{position:fixed;top:0;left:0;right:0;z-index:2147483647;' +
      'background:rgba(235,248,253,.97);color:#0b4f6c;padding:7px 12px 8px;' +
      'box-shadow:0 2px 10px rgba(0,0,0,.18);font:600 13px/1.35 system-ui,sans-serif}' +
      '#edFetchProgress .ed-fetch-track{height:4px;margin-top:6px;background:#cfe6f0;' +
      'border-radius:3px;overflow:hidden}' +
      '#edFetchProgress .ed-fetch-fill{height:100%;width:32%;background:#0b4f6c;' +
      'border-radius:3px;animation:edFetchSlide 1.05s linear infinite}' +
      '#edFetchProgress .ed-fetch-done{animation:none;width:100%}';

    if (!document.getElementById('edFetchProgressStyle')) {
      style.id = 'edFetchProgressStyle';
      document.head.appendChild(style);
    }

    panel = document.createElement('div');
    panel.id = 'edFetchProgress';
    panel.style.display = 'none';
    panel.innerHTML =
      '<span id="edFetchLabel">Fetching from Google Drive…</span>' +
      '<div class="ed-fetch-track"><div class="ed-fetch-fill"></div></div>';
    document.body.appendChild(panel);

    labelEl = panel.querySelector('#edFetchLabel');
    fillEl = panel.querySelector('.ed-fetch-fill');
    ready = true;

    if (visible) {
      if (labelEl) labelEl.textContent = currentText;
      if (currentPercent >= 0) applyPercent(currentPercent);
      panel.style.display = 'block';
    }
    return true;
  }

  function mode() {
    var b = bridge();
    try {
      return b && typeof b.getMode === 'function' ? b.getMode() : '';
    } catch (e) {
      return '';
    }
  }

  function show(text) {
    currentText = text || 'Fetching from Google Drive…';
    currentPercent = -1;
    visible = true;
    ensure();
    if (labelEl) labelEl.textContent = currentText;
    if (panel) panel.style.display = 'block';
    if (fillEl) {
      fillEl.style.animation = '';
      fillEl.style.width = '32%';
      fillEl.classList.remove('ed-fetch-done');
    }
    nativeCall('showFetchProgress', [currentText]);
  }

  function set(text, percent) {
    currentText = text || 'Fetching from Google Drive…';
    currentPercent = Math.max(0, Math.min(100, Number(percent) || 0));
    visible = true;
    ensure();
    if (labelEl) labelEl.textContent = currentText;
    if (panel) panel.style.display = 'block';
    applyPercent(currentPercent);
    nativeCall('setFetchProgress', [currentText, currentPercent]);
  }

  function hold() {
    holdCount += 1;
  }

  function release() {
    holdCount = Math.max(0, holdCount - 1);
  }

  function hide() {
    if (holdCount > 0) return;
    visible = false;
    if (panel) panel.style.display = 'none';
    nativeCall('hideFetchProgress', []);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensure, { once: true });
  } else {
    ensure();
  }

  return { show: show, set: set, hide: hide, hold: hold, release: release, mode: mode };
})();
