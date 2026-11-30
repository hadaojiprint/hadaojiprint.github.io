(function () {
  const setupYahooAdsTag = () => {
    window.yjDataLayer = window.yjDataLayer || [];
    window.ytag = window.ytag || function () {
      window.yjDataLayer.push(arguments);
    };
    window.ytag({
      type: 'ycl_cookie',
      config: { ycl_use_non_cookie_storage: true }
    });

    if (!document.querySelector('script[data-yahoo-ads-tag]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://s.yimg.jp/images/listing/tool/cv/ytag.js';
      script.dataset.yahooAdsTag = 'true';
      document.head.appendChild(script);
    }
  };

  setupYahooAdsTag();

  const menuMarkup = `
    <div class="site-menu-title">
      <div><small>PAUSE / SITE MENU</small><b>冒険メニュー</b></div>
      <button type="button" data-menu-close aria-label="サイトメニューを閉じる">×</button>
    </div>
    <nav>
      <a href="/#top"><span>01</span><b>トップ</b><small>冒険島のスタート地点</small></a>
      <a href="/#guide"><span>02</span><b>初心者ガイド</b><small>Tシャツ作りの基本装備</small></a>
      <a href="/#topics"><span>03</span><b>島を選ぶ</b><small>テーマ別の攻略マップ</small></a>
      <a href="/#articles"><span>04</span><b>記事一覧</b><small>全15ミッションを読む</small></a>
      <a href="/prices/"><span>05</span><b>料金目安</b><small>プリントイメージで参考価格を見る</small></a>
      <a href="/works/"><span>06</span><b>制作事例</b><small>プリント装備を見る</small></a>
      <a href="/faq/"><span>07</span><b>よくある質問</b><small>冒険者の酒場で疑問を解決</small></a>
      <a href="/tools/tshirt-simulator/"><span>HPS</span><b>プリントシミュレーター</b><small>ウェアに画像・文字を載せてみる</small></a>
      <a href="/tools/print-data/"><span>HCG</span><b>クリッピングジェネレータ</b><small>背景色を除去し、実寸・PPIを整える</small></a>
      <a class="menu-estimate" href="/estimate/"><span>GO</span><b>無料見積もり</b><small>分かる項目だけで相談OK</small></a>
      <a class="menu-line line-contact-link" href="https://lin.ee/YDuYZbM" target="_blank" rel="noopener"><span>裏</span><b>公式LINEで相談</b><small>クリアできないときの救済ルート</small></a>
    </nav>
    <div class="site-menu-sub"><a href="/about/">運営者情報</a><a href="/contact/">お問い合わせ</a><a href="/privacy/">プライバシー</a></div>
  `;

  let toggle = document.querySelector('.site-menu-toggle');
  let menu = document.getElementById('site-menu');
  let backdrop = document.querySelector('.site-menu-backdrop');

  if (!toggle) {
    const header = document.querySelector('.game-header');
    if (!header) return;

    let actions = header.querySelector('.header-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'header-actions';
      const headerCta = Array.from(header.children).find((element) =>
        element.matches && element.matches('a.pixel-button.small')
      );
      if (headerCta) actions.appendChild(headerCta);
      header.appendChild(actions);
    }

    toggle = document.createElement('button');
    toggle.className = 'site-menu-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'サイトメニューを開く');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'site-menu');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    actions.appendChild(toggle);
  }

  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'site-menu-backdrop';
    backdrop.setAttribute('data-menu-close', '');
    backdrop.hidden = true;
    document.body.appendChild(backdrop);
  }

  if (!menu) {
    menu = document.createElement('aside');
    menu.className = 'site-menu';
    menu.id = 'site-menu';
    menu.setAttribute('aria-label', 'サイトメニュー');
    menu.hidden = true;
    menu.innerHTML = menuMarkup;
    document.body.appendChild(menu);
  }

  // Existing article menus also receive the simulator link.
  if (!menu.querySelector('a[href="/tools/tshirt-simulator/"]')) {
    const nav = menu.querySelector('nav');
    if (nav) {
      const link = document.createElement('a');
      link.href = '/tools/tshirt-simulator/';
      link.innerHTML = '<span>HPS</span><b>プリントシミュレーター</b><small>ウェアに画像・文字を載せてみる</small>';
      nav.insertBefore(link, nav.querySelector('.menu-estimate'));
    }
  }

  // Add HCG to existing page menus without duplicating their links.
  if (!menu.querySelector('a[href="/tools/print-data/"]')) {
    const nav = menu.querySelector('nav');
    if (nav) {
      const link = document.createElement('a');
      link.href = '/tools/print-data/';
      link.innerHTML = '<span>HCG</span><b>クリッピングジェネレータ</b><small>背景色を除去し、実寸・PPIを整える</small>';
      const simulator = nav.querySelector('a[href="/tools/tshirt-simulator/"]');
      nav.insertBefore(link, simulator ? simulator.nextSibling : nav.querySelector('.menu-estimate'));
    }
  }

  const setOpen = (open) => {
    menu.hidden = !open;
    backdrop.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'サイトメニューを閉じる' : 'サイトメニューを開く');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus();
    } else {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.querySelectorAll('[data-menu-close]').forEach((button) =>
    button.addEventListener('click', () => setOpen(false))
  );
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  // Track navigation intent, not confirmed LINE friend additions or enquiries.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    const isLine = url.hostname === 'lin.ee' || (url.hostname === 'line.me' && url.pathname.startsWith('/R/ti/p/'));
    if (!isLine) {
      const name = url.origin === location.origin && /^\/estimate\/?$/.test(url.pathname) ? 'estimate_click'
        : url.origin === location.origin && /^\/contact\/?$/.test(url.pathname) ? 'contact_click'
        : url.protocol === 'mailto:' ? 'email_contact_click' : null;
      if (name && typeof gtag === 'function') gtag('event', name, {
        event_category: 'contact', page_path: location.pathname,
        event_label: link.closest('.site-menu') ? 'site_menu' : 'page_cta',
        transport_type: 'beacon'
      });
      return;
    }
      if (typeof gtag === 'function') {
        gtag('event', 'line_click', {
          event_category: 'contact',
          event_label: link.closest('.site-menu') ? 'site_menu' : 'page_cta',
          link_url: link.href,
          page_path: window.location.pathname,
          link_text: (link.textContent || '').replace(/\s+/g, ' ').trim()
        });
      }
      if (typeof window.ytag === 'function') {
        window.ytag({
          type: 'yss_conversion',
          config: {
            yahoo_conversion_id: '1001404918',
            yahoo_conversion_label: 'vC9dCI-n-4odELaTo4pE',
            yahoo_conversion_value: '0'
          }
        });
        window.ytag({
          type: 'yjad_conversion',
          config: {
            yahoo_ydn_conv_io: 'MwrnwpKGl72LOwEpCftN5Q..',
            yahoo_ydn_conv_label: 'WGV9JVJDDR912131IQ1381289',
            yahoo_ydn_conv_transaction_id: '',
            yahoo_ydn_conv_value: '0'
          }
        });
      }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
})();
