(() => {
  'use strict';
  const id = document.currentScript.dataset.measurement;
  if (location.origin !== 'https://mieru-biology.github.io' || !/^G-[A-Z0-9]+$/.test(id) || window.__mieruGA || window.self !== window.top) return;
  window.__mieruGA = true;
  const key = 'mieru-analytics-choice';
  function init() {
    const dialog = document.createElement('dialog');
    dialog.lang = 'ja';
    dialog.setAttribute('aria-label', 'アクセス解析の設定');
    dialog.style.cssText = 'max-width:min(90vw,420px);box-sizing:border-box;padding:20px;border:1px solid #bed9d4;border-radius:14px;background:white;color:#163e40;font:15px/1.7 sans-serif';
    dialog.innerHTML = '<strong>アクセス解析の設定</strong><p>教材の改善のため、許可した場合のみ Google Analytics 4 を使用します。Cookie を利用し、閲覧ページや端末情報などを Google に送信します。広告には利用しません。拒否してもすべての教材を使えます。画面下の「解析設定」で変更できます。</p><a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener noreferrer">Google のデータ利用について</a><br>';
    function button(parent, label, action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'display:inline-block;width:auto;min-height:32px;margin:5px;padding:5px 10px;background:white;color:#135450;border:1px solid #7caaa3;border-radius:8px;font:14px sans-serif;cursor:pointer';
      b.addEventListener('click', action);
      parent.appendChild(b);
      return b;
    }
    function start() {
      if (window['ga-disable-' + id] === false) return;
      if (document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
        window['ga-disable-' + id] = false;
        return;
      }
      window['ga-disable-' + id] = false;
      window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
      gtag('js', new Date());
      gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
        page_location:location.origin + location.pathname, page_referrer:document.referrer ? new URL(document.referrer).origin : ''});
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(tag);
    }
    function choose(value) {
      if (dialog.open) dialog.close();
      promptBox.remove();
        settings.style.display = "inline-block";
      try { localStorage.setItem(key, value); } catch {}
      if (value === 'yes') return start();
      window['ga-disable-' + id] = true;
      for (const pair of document.cookie.split(';')) {
        const name = pair.trim().split('=')[0];
        if (/^_ga(?:_|$)/.test(name)) {
          for (const domain of ['', '; Domain=' + location.hostname])
            document.cookie = name + '=; Max-Age=0; Path=/' + domain;
        }
      }
    }
    button(dialog,'許可しない',()=>choose('no'));
    button(dialog,'許可する',()=>choose('yes'));
    document.body.appendChild(dialog);
    const settings = button(document.body,'解析設定',()=>dialog.showModal());
    settings.style.cssText += ';position:fixed;bottom:0;right:0;z-index:10000;font-size:12px';
    const promptBox = document.createElement('aside');
    promptBox.setAttribute('aria-label', 'アクセス解析の選択');
    promptBox.style.cssText = 'position:fixed;inset:auto 8px max(8px,env(safe-area-inset-bottom)) auto;width:min(360px,calc(100vw - 16px));height:auto;box-sizing:border-box;padding:10px 12px 6px;background:white;color:#163e40;border:1px solid #bed9d4;border-radius:12px;box-shadow:0 3px 18px #17394024;font:14px/1.5 sans-serif;z-index:10000';
    promptBox.textContent = '教材の改善のため、Google Analytics 4 で Cookie を使って閲覧状況を分析してもよいですか？';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center';
    promptBox.appendChild(actions);
    button(actions,'許可しない',()=>choose('no'));
    button(actions,'許可する',()=>choose('yes'));
    button(actions,'詳細',()=>dialog.showModal());
    let choice;
    try { choice = localStorage.getItem(key); } catch {}
    if (choice === 'yes') start();
    else if (choice !== 'no') {
      settings.style.display = 'none';
      document.body.appendChild(promptBox);
    }
  }
  if (document.readyState === 'complete') init();
  else window.addEventListener('DOMContentLoaded', init, {once:true});
})();