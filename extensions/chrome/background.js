/**
 * Review Reply AI - Background Service Worker
 * Handles API calls and usage tracking.
 */

const API_ENDPOINT = 'https://review-reply.kando1.com/api/generate';
const FREE_LIMIT = 50; // Testing: raised from 5

// ── Usage tracking ──

async function getUsage() {
  const data = await chrome.storage.local.get(['usageCount', 'usageMonth']);
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Reset counter on new month
  if (data.usageMonth !== currentMonth) {
    await chrome.storage.local.set({ usageCount: 0, usageMonth: currentMonth });
    return { count: 0, month: currentMonth, limit: FREE_LIMIT };
  }

  return {
    count: data.usageCount || 0,
    month: currentMonth,
    limit: FREE_LIMIT,
  };
}

async function incrementUsage() {
  const usage = await getUsage();
  const newCount = usage.count + 1;
  await chrome.storage.local.set({ usageCount: newCount, usageMonth: usage.month });
  return { ...usage, count: newCount };
}

// ── API call ──

async function generateReplies(reviewData) {
  const usage = await getUsage();

  if (usage.count >= FREE_LIMIT) {
    return {
      success: false,
      error: 'limit_reached',
      message: `You've used all ${FREE_LIMIT} free generations this month. Upgrade to Pro for unlimited replies!`,
      usage,
    };
  }

  const tones = ['Professional', 'Friendly', 'Empathetic'];
  const results = [];

  try {
    // API returns 3 reply variants in one call
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewText: reviewData.review,
        industry: reviewData.industry || 'General',
        tone: 'Professional',
        starRating: reviewData.rating || 3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const apiReplies = data.replies || [];

    // Map API's 3 replies to our tone labels
    for (let i = 0; i < 3; i++) {
      const tone = tones[i] || 'Professional';
      const r = apiReplies[i];
      results.push({
        tone,
        title: r?.title || tone,
        reply: r?.reply || '',
      });
    }
  } catch (err) {
    // If API fails, return 3 error entries
    for (const tone of tones) {
      results.push({ tone, reply: '', error: err.message });
    }
  }

  // Increment usage only if at least one reply succeeded
  const hasSuccess = results.some(r => r.reply && !r.error);
  const updatedUsage = hasSuccess ? await incrementUsage() : usage;

  return {
    success: hasSuccess,
    replies: results,
    usage: updatedUsage,
    reviewData,
  };
}

// ── Message handling ──

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GENERATE_REPLY') {
    generateReplies(msg.payload).then((result) => {
      // Store result for popup to read
      chrome.storage.local.set({ lastResult: result });
      // Also try to send to popup directly
      chrome.runtime.sendMessage({ type: 'REPLY_RESULT', payload: result }).catch(() => {
        // Popup might not be open yet, that's fine — data is in storage
      });
    });
    // Don't block
    return false;
  }

  if (msg.type === 'REQUEST_GENERATE') {
    generateReplies(msg.payload).then((result) => {
      sendResponse(result);
    });
    return true; // async response
  }

  if (msg.type === 'GET_USAGE') {
    getUsage().then((usage) => {
      sendResponse(usage);
    });
    return true;
  }
});

// Open popup when AI Reply button is clicked
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === 'GENERATE_REPLY' && sender.tab) {
    chrome.action.openPopup().catch(() => {
      // openPopup may not be available in all contexts; user can click the icon
    });
  }
});
