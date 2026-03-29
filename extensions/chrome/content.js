/**
 * Review Reply AI - Content Script
 * Detects GBP review cards and injects "AI Reply" buttons.
 */

(function () {
  'use strict';

  const BUTTON_CLASS = 'rrai-ai-reply-btn';
  const PROCESSED_ATTR = 'data-rrai-processed';

  // ── Selectors for GBP review pages ──
  // business.google.com uses different DOM than Maps; we try multiple selectors.
  const REVIEW_CARD_SELECTORS = [
    // business.google.com review management
    '[data-review-id]',
    '.review-card',
    // Google Maps "manage reviews" panel
    'div[data-attrid="review"]',
    'div[jscontroller] div[data-review-id]',
    // Generic fallback – cards that contain star ratings and review body
    '.goog-inline-block[role="listitem"]',
    // Newer Maps UI
    'div[data-expandable-section]',
    'div.fontBodyMedium[tabindex="-1"]',
    // Google Search "クチコミに返信" dialog — review items inside the panel
    'div[data-review-id][jscontroller]',
    'div[jscontroller] div[data-star-rating]',
    // Google Search review reply panel — each review block
    'c-wiz[data-review-id]',
    // Google Search Business Panel — review cards in popup
    'div[jsname] div[data-encoded-review-id]',
    'div[data-review-source]',
  ];

  const REPLY_BUTTON_SELECTORS = [
    'button[aria-label*="Reply"]',
    'button[aria-label*="reply"]',
    'button[aria-label*="返信"]',
    'a[aria-label*="Reply"]',
    'span[role="button"]',
    // Google Search reply dialog buttons
    'button[jsname]',
  ];

  // ── Helpers ──

  function getStarRating(card) {
    // aria-label like "Rated 4.0 out of 5"
    const ariaEl = card.querySelector('[aria-label*="out of"]') ||
                   card.querySelector('[aria-label*="星"]') ||
                   card.querySelector('[role="img"][aria-label]');
    if (ariaEl) {
      const match = ariaEl.getAttribute('aria-label').match(/(\d(?:\.\d)?)/);
      if (match) return parseFloat(match[1]);
    }
    // Count filled star icons
    const stars = card.querySelectorAll('img[src*="star"], svg.star-filled, span.star-fill');
    if (stars.length > 0) return stars.length;
    return null;
  }

  function getReviewText(card) {
    // Try data attribute first
    const body = card.querySelector('.review-text, [data-review-body], .review-full-text, .MyEned');
    if (body) return body.textContent.trim();
    // Fallback: longest paragraph-like element
    const paragraphs = [...card.querySelectorAll('span, div')]
      .filter(el => el.children.length === 0 && el.textContent.trim().length > 20)
      .sort((a, b) => b.textContent.length - a.textContent.length);
    return paragraphs.length > 0 ? paragraphs[0].textContent.trim() : '';
  }

  function getReviewerName(card) {
    const nameEl = card.querySelector('[data-reviewer-name], .reviewer-name, .d4r55, a[href*="/contrib/"]');
    return nameEl ? nameEl.textContent.trim() : '';
  }

  function getBusinessName() {
    // business.google.com – title often contains business name
    const titleEl = document.querySelector('[data-business-name], .business-name, h1');
    if (titleEl) return titleEl.textContent.trim();
    // URL-based extraction
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) return ogTitle.content;
    return document.title.replace(/ - Google.*$/, '').trim();
  }

  function detectIndustry() {
    // Try to find Google's business category text on the page
    const categoryEls = document.querySelectorAll(
      'button[jsaction*="category"], span.fontBodyMedium, span[jstcache], .LrzXr, .mgr77e, .YhemCb, .ZQ6we'
    );
    const text = [...categoryEls].map(e => e.textContent.toLowerCase()).join(' ');

    const mapping = {
      'dental': 'Dental', '歯科': 'Dental', '歯医者': 'Dental', 'dentist': 'Dental',
      'restaurant': 'Restaurant', 'レストラン': 'Restaurant', '飲食': 'Restaurant',
      'cafe': 'Restaurant', 'カフェ': 'Restaurant', 'ラーメン': 'Restaurant',
      'salon': 'Salon', 'サロン': 'Salon', '美容': 'Salon', 'hair': 'Salon', 'barber': 'Salon',
      'hotel': 'Hotel', 'ホテル': 'Hotel', '旅館': 'Hotel', 'inn': 'Hotel',
      'chiropractic': 'Chiropractic', '整体': 'Chiropractic', 'chiropractor': 'Chiropractic',
      'clinic': 'Medical Clinic', 'クリニック': 'Medical Clinic', '病院': 'Medical Clinic', 'medical': 'Medical Clinic',
      'real estate': 'Real Estate', '不動産': 'Real Estate',
      'gym': 'Fitness Gym', 'fitness': 'Fitness Gym', 'ジム': 'Fitness Gym',
      'auto repair': 'Auto Repair', '自動車': 'Auto Repair', 'mechanic': 'Auto Repair',
      'pet': 'Pet Grooming', 'ペット': 'Pet Grooming', 'grooming': 'Pet Grooming',
    };

    for (const [keyword, industry] of Object.entries(mapping)) {
      if (text.includes(keyword)) return industry;
    }
    return 'General';
  }

  function detectLanguage(text) {
    if (!text) return 'en';
    // Simple heuristic: Japanese / Korean / Chinese chars
    if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text)) return 'ja';
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko';
    if (/[\u0E00-\u0E7F]/.test(text)) return 'th';
    if (/[àâäéèêëïîôùûüÿçœæ]/i.test(text)) return 'fr';
    if (/[äöüß]/i.test(text)) return 'de';
    if (/[áéíóúñ¿¡]/i.test(text)) return 'es';
    return 'en';
  }

  // ── Button injection ──

  // ── Inline Panel ──

  function createPanel(card, reviewData) {
    // Remove existing panel on this card
    const old = card.querySelector('.rrai-panel');
    if (old) old.remove();

    const panel = document.createElement('div');
    panel.className = 'rrai-panel';
    panel.innerHTML = `
      <div class="rrai-panel-header">
        <span>✨ Review Reply AI</span>
        <button class="rrai-panel-close" title="Close">×</button>
      </div>
      <div class="rrai-panel-body">
        <div class="rrai-panel-loading">
          <div class="rrai-spinner"></div>
          <span>Generating replies…</span>
        </div>
      </div>
      <div class="rrai-panel-footer">
        <span class="rrai-usage-text">…</span>
        <a href="https://review-reply.kando1.com" target="_blank">review-reply.kando1.com</a>
      </div>
    `;

    // Close button
    panel.querySelector('.rrai-panel-close').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      panel.remove();
    });

    card.appendChild(panel);

    // Load usage
    chrome.runtime.sendMessage({ type: 'GET_USAGE' }, (usage) => {
      if (usage) {
        const remaining = Math.max(0, usage.limit - usage.count);
        const usageEl = panel.querySelector('.rrai-usage-text');
        if (usageEl) usageEl.textContent = `${remaining}/${usage.limit} free replies remaining`;
      }
    });

    // Request generation
    chrome.runtime.sendMessage({ type: 'REQUEST_GENERATE', payload: reviewData }, (result) => {
      const body = panel.querySelector('.rrai-panel-body');
      if (!body) return; // panel was closed

      if (chrome.runtime.lastError || !result) {
        body.innerHTML = '<div class="rrai-panel-error">Connection error. Click AI Reply to retry.</div>';
        return;
      }

      if (result.error === 'limit_reached') {
        body.innerHTML = `
          <div class="rrai-panel-limit">
            <div style="font-size:24px;margin-bottom:8px">🔒</div>
            <strong>Free Limit Reached</strong>
            <p style="font-size:13px;color:#666;margin-top:4px">${result.message || ''}</p>
            <a href="https://review-reply.kando1.com/#pricing" target="_blank">Upgrade to Pro →</a>
          </div>`;
        return;
      }

      if (!result.success) {
        body.innerHTML = '<div class="rrai-panel-error">Failed to generate replies. Click AI Reply to retry.</div>';
        return;
      }

      // Update usage
      if (result.usage) {
        const remaining = Math.max(0, result.usage.limit - result.usage.count);
        const usageEl = panel.querySelector('.rrai-usage-text');
        if (usageEl) usageEl.textContent = `${remaining}/${result.usage.limit} free replies remaining`;
      }

      // Render replies
      const tones = ['Professional', 'Friendly', 'Empathetic'];
      const toneClasses = ['professional', 'friendly', 'empathetic'];
      const toneIcons = ['💼', '😊', '💙'];

      body.innerHTML = result.replies.map((r, i) => `
        <div class="rrai-reply-card">
          <div class="rrai-reply-header">
            <span class="rrai-tone-badge ${toneClasses[i]}">${toneIcons[i]} ${tones[i]}</span>
            <button class="rrai-copy-btn" data-reply-index="${i}">📋 Copy</button>
          </div>
          <p class="rrai-reply-text">${escapeHtml(r.reply || r.error || '')}</p>
        </div>
      `).join('');

      // Copy buttons
      body.querySelectorAll('.rrai-copy-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const idx = parseInt(btn.dataset.replyIndex);
          const text = result.replies[idx]?.reply || '';
          if (!text) return;
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          btn.textContent = '✅ Copied!';
          btn.classList.add('copied');
          setTimeout(() => { btn.textContent = '📋 Copy'; btn.classList.remove('copied'); }, 2000);
        });
      });
    });

    return panel;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function createAIReplyButton(reviewData) {
    const btn = document.createElement('button');
    btn.className = BUTTON_CLASS;
    btn.textContent = 'AI Reply ✨';
    btn.title = 'Generate AI reply with Review Reply AI';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Find the parent review card and show inline panel
      const card = btn.closest('[' + PROCESSED_ATTR + ']') || btn.parentElement;
      createPanel(card, reviewData);
    });

    return btn;
  }

  function processReviewCard(card) {
    // If card was processed but button is gone (e.g. Google Translate rebuilt DOM), re-inject
    if (card.getAttribute(PROCESSED_ATTR)) {
      if (card.querySelector('.' + BUTTON_CLASS)) return; // button still there
      // Button was removed — clear flag and re-process
      card.removeAttribute(PROCESSED_ATTR);
    }
    card.setAttribute(PROCESSED_ATTR, 'true');

    const reviewText = getReviewText(card);
    if (!reviewText) return; // Skip cards without review text

    // Check if button already exists in this card OR any ancestor
    if (card.querySelector('.' + BUTTON_CLASS)) return;
    if (card.closest && card.closest('.' + BUTTON_CLASS.replace(/\s/g, '.'))) return;
    // Check if any ancestor already has our button (nested selector match)
    let ancestor = card.parentElement;
    while (ancestor) {
      if (ancestor.querySelector && ancestor.getAttribute(PROCESSED_ATTR) && ancestor.querySelector('.' + BUTTON_CLASS)) return;
      ancestor = ancestor.parentElement;
    }

    const reviewData = {
      review: reviewText,
      rating: getStarRating(card),
      reviewerName: getReviewerName(card),
      businessName: getBusinessName(),
      language: detectLanguage(reviewText),
      industry: detectIndustry(),
    };

    const btn = createAIReplyButton(reviewData);

    // Try to insert near the native Reply button
    let inserted = false;
    for (const sel of REPLY_BUTTON_SELECTORS) {
      const replyBtn = card.querySelector(sel);
      if (replyBtn && !replyBtn.closest('.' + BUTTON_CLASS)) {
        replyBtn.parentElement.insertBefore(btn, replyBtn.nextSibling);
        inserted = true;
        break;
      }
    }

    // Fallback: append to card
    if (!inserted) {
      const container = document.createElement('div');
      container.className = 'rrai-btn-container';
      container.appendChild(btn);
      card.appendChild(container);
    }
  }

  function scanForReviews() {
    // Track all cards we've touched this scan to avoid duplicate buttons
    const processed = new Set();

    // Method 1: Try known selectors
    for (const selector of REVIEW_CARD_SELECTORS) {
      try {
        const cards = document.querySelectorAll(selector);
        cards.forEach(card => {
          // Skip if this element or a descendant/ancestor is already processed this scan
          if (processed.has(card)) return;
          let dominated = false;
          for (const prev of processed) {
            if (prev.contains(card) || card.contains(prev)) { dominated = true; break; }
          }
          if (dominated) return;
          processed.add(card);
          processReviewCard(card);
        });
      } catch (e) { /* invalid selector in some contexts */ }
    }

    // Method 2: Heuristic — find any container with star rating + text near a reply/返信 button
    // This handles Google Search review popups
    const replyButtons = document.querySelectorAll(
      'button[aria-label*="返信"], button[aria-label*="Reply"], button:not([class])');
    replyButtons.forEach(btn => {
      if (btn.textContent.trim() !== '返信' && btn.textContent.trim() !== 'Reply') return;
      // Walk up to find a container that has stars + review text
      let container = btn.closest('[jscontroller]') || btn.parentElement?.parentElement?.parentElement;
      if (!container || container.getAttribute(PROCESSED_ATTR)) return;
      // Check if there's star rating nearby
      const hasStars = container.querySelector('[aria-label*="星"], [aria-label*="star"], [aria-label*="out of"], img[src*="star"]');
      if (!hasStars) {
        // Try wider parent
        container = container.parentElement;
        if (!container || container.getAttribute(PROCESSED_ATTR)) return;
      }
      processReviewCard(container);
    });
  }

  // ── MutationObserver for dynamic content ──

  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        shouldScan = true;
        break;
      }
    }
    if (shouldScan) {
      // Debounce scanning
      clearTimeout(observer._timer);
      observer._timer = setTimeout(scanForReviews, 500);
    }
  });

  // ── Listen for messages from popup/background ──
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'GET_REVIEW_DATA') {
      chrome.storage.local.get('currentReview', (data) => {
        sendResponse(data.currentReview || null);
      });
      return true;
    }
  });

  // ── Init ──
  function init() {
    scanForReviews();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
