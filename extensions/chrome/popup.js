/**
 * Review Reply AI - Popup Script
 */

(function () {
  'use strict';

  // ── DOM refs ──
  const els = {
    reviewSection: document.getElementById('review-section'),
    reviewerName: document.getElementById('reviewer-name'),
    starRating: document.getElementById('star-rating'),
    reviewText: document.getElementById('review-text'),
    loading: document.getElementById('loading'),
    errorState: document.getElementById('error-state'),
    errorMessage: document.getElementById('error-message'),
    limitState: document.getElementById('limit-state'),
    limitMessage: document.getElementById('limit-message'),
    emptyState: document.getElementById('empty-state'),
    repliesSection: document.getElementById('replies-section'),
    replyProfessional: document.getElementById('reply-professional'),
    replyFriendly: document.getElementById('reply-friendly'),
    replyEmpathetic: document.getElementById('reply-empathetic'),
    retryBtn: document.getElementById('retry-btn'),
    usageText: document.getElementById('usage-text'),
  };

  let currentReviewData = null;

  // ── UI helpers ──

  function showOnly(section) {
    ['loading', 'errorState', 'limitState', 'emptyState', 'repliesSection'].forEach(key => {
      els[key].classList.add('hidden');
    });
    if (section && els[section]) {
      els[section].classList.remove('hidden');
    }
  }

  function renderStars(rating) {
    if (!rating) return '';
    const full = Math.round(rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  function showReview(data) {
    els.reviewerName.textContent = data.reviewerName || 'Anonymous';
    els.starRating.textContent = renderStars(data.rating);
    const text = data.review || '';
    els.reviewText.textContent = text.length > 300 ? text.substring(0, 300) + '…' : text;
    els.reviewSection.classList.remove('hidden');
  }

  function showReplies(result) {
    const toneMap = {
      professional: els.replyProfessional,
      friendly: els.replyFriendly,
      empathetic: els.replyEmpathetic,
    };

    result.replies.forEach((r) => {
      const el = toneMap[r.tone];
      if (el) {
        el.textContent = r.error ? `⚠ Error: ${r.error}` : r.reply;
      }
    });

    showOnly('repliesSection');
    updateUsage(result.usage);
  }

  function showError(message) {
    els.errorMessage.textContent = message;
    showOnly('errorState');
  }

  function showLimitReached(message, usage) {
    els.limitMessage.textContent = message || `You've used ${usage.count}/${usage.limit} free generations this month.`;
    showOnly('limitState');
    updateUsage(usage);
  }

  function updateUsage(usage) {
    if (usage) {
      const remaining = Math.max(0, usage.limit - usage.count);
      els.usageText.textContent = `${remaining}/${usage.limit} free replies remaining`;
    }
  }

  // ── Copy ──

  document.querySelectorAll('.btn-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const index = parseInt(btn.dataset.index);
      const tones = ['professional', 'friendly', 'empathetic'];
      const textEl = document.getElementById(`reply-${tones[index]}`);
      const text = textEl ? textEl.textContent : '';

      if (!text || text.startsWith('⚠')) return;

      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = '✅ Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = '📋 Copy';
          btn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        btn.textContent = '✅ Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = '📋 Copy';
          btn.classList.remove('copied');
        }, 2000);
      }
    });
  });

  // ── Retry ──

  els.retryBtn.addEventListener('click', () => {
    if (currentReviewData) {
      triggerGeneration(currentReviewData);
    }
  });

  // ── Generation ──

  function triggerGeneration(reviewData) {
    currentReviewData = reviewData;
    showReview(reviewData);
    showOnly('loading');

    chrome.runtime.sendMessage(
      { type: 'REQUEST_GENERATE', payload: reviewData },
      (result) => {
        if (chrome.runtime.lastError) {
          showError('Connection error. Please try again.');
          return;
        }

        if (!result) {
          showError('No response from background. Please try again.');
          return;
        }

        if (result.error === 'limit_reached') {
          showLimitReached(result.message, result.usage);
          return;
        }

        if (!result.success) {
          showError('Failed to generate replies. Please try again.');
          return;
        }

        showReplies(result);
      }
    );
  }

  // ── Init ──

  async function init() {
    // Load usage
    chrome.runtime.sendMessage({ type: 'GET_USAGE' }, (usage) => {
      if (usage) updateUsage(usage);
    });

    // Check if there's a pending review from content script click
    const data = await chrome.storage.local.get(['currentReview', 'lastResult']);

    if (data.currentReview) {
      const reviewData = data.currentReview;
      showReview(reviewData);

      // Check if we already have a result
      if (data.lastResult && data.lastResult.reviewData &&
          data.lastResult.reviewData.review === reviewData.review) {
        // Show existing result
        if (data.lastResult.error === 'limit_reached') {
          showLimitReached(data.lastResult.message, data.lastResult.usage);
        } else if (data.lastResult.success) {
          showReplies(data.lastResult);
        } else {
          // Generate fresh
          triggerGeneration(reviewData);
        }
      } else {
        // Generate new replies
        triggerGeneration(reviewData);
      }
    } else {
      showOnly('emptyState');
    }
  }

  // Listen for results from background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'REPLY_RESULT') {
      const result = msg.payload;
      if (result.error === 'limit_reached') {
        showLimitReached(result.message, result.usage);
      } else if (result.success) {
        if (result.reviewData) showReview(result.reviewData);
        showReplies(result);
      } else {
        showError('Failed to generate replies.');
      }
    }
  });

  init();
})();
