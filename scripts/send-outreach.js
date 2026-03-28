#!/usr/bin/env node

/**
 * Sales Outreach Email Generator
 *
 * Reads sales-leads.csv and generates personalized outreach emails
 * based on business data including negative reviews when available.
 *
 * Usage: node scripts/send-outreach.js
 */

const fs = require('fs');
const path = require('path');

// Simple CSV parser (no external dependencies)
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');

  return lines.slice(1).map(line => {
    // Basic CSV parsing - handles quoted fields
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim()); // Push the last value

    const obj = {};
    headers.forEach((header, i) => {
      obj[header.trim()] = values[i] || '';
    });
    return obj;
  });
}

// Email template generator
function generateEmail(lead) {
  const isJapanese = lead.Country === 'JP';

  if (isJapanese) {
    return generateJapaneseEmail(lead);
  } else {
    return generateEnglishEmail(lead);
  }
}

function generateEnglishEmail(lead) {
  const hasNegativeReview = lead['Sample Review'] && lead['Sample Review'].length > 0;

  const subject = hasNegativeReview
    ? `Turn reviews like "${lead['Sample Review'].substring(0, 30)}..." into opportunities`
    : `${lead.Name} - AI-powered review responses in seconds`;

  const reviewSection = hasNegativeReview ? `
I noticed one of your reviews mentioned: "${lead['Sample Review']}"

Even challenging feedback like this is an opportunity to show professionalism and care. Our AI helps you craft thoughtful responses that:
- Acknowledge the concern authentically
- Demonstrate commitment to improvement
- Convert frustrated customers into advocates
` : `
Managing online reviews can be time-consuming, especially when you're focused on delivering great service to your patients/customers.
`;

  return `To: ${lead.Email || '[Email from contact form]'}
Subject: ${subject}
---

Hi ${lead.Name} team,

I'm reaching out because I saw you have ${lead.Reviews} reviews on Google Maps with a ${lead.Rating}★ rating.${reviewSection}
Our tool (review-reply.ai) generates 3 personalized response options for any review in under 10 seconds using Claude AI. You pick your favorite tone (professional, friendly, or empathetic), review the AI suggestions, and post.

Benefits for ${lead.Industry.toLowerCase()} practices:
• Save 15+ minutes per review response
• Never miss responding to a review again
• Maintain consistent, professional communication
• Free tier: 5 replies/month to try it risk-free

Would you be open to a quick 10-minute call this week to see if it could help ${lead.Name}?

You can also try it yourself at: https://review-reply.ai

Best,
[Your Name]
Review Reply AI

---
Contact form: https://${lead['Contact URL']}
`;
}

function generateJapaneseEmail(lead) {
  const hasNegativeReview = lead['Sample Review'] && lead['Sample Review'].length > 0;

  const subject = hasNegativeReview
    ? `「${lead['Sample Review'].substring(0, 20)}...」のようなレビューを成長の機会に`
    : `${lead.Name}様 - AIで口コミ返信を数秒で作成`;

  const reviewSection = hasNegativeReview ? `
お客様のレビューで以下のようなコメントを拝見しました:
「${lead['Sample Review']}」

このような厳しいフィードバックも、プロフェッショナリズムと誠意を示す絶好の機会です。当社のAIは、以下のような返信文を作成します:
- 課題を真摯に受け止める
- 改善への取り組みを示す
- 不満を持ったお客様を支持者に変える
` : `
オンラインレビューへの返信管理は時間がかかりますが、患者様/お客様へのサービス提供に集中したいですよね。
`;

  return `To: ${lead.Email || '[コンタクトフォームからメール]'}
Subject: ${subject}
---

${lead.Name} 様

Googleマップで${lead.Reviews}件のレビュー(評価${lead.Rating}★)を拝見し、ご連絡させていただきました。${reviewSection}
当社のツール(review-reply.ai)は、Claude AIを使用して、どんなレビューに対しても10秒以内に3つのパーソナライズされた返信案を生成します。お好みのトーン(プロフェッショナル、フレンドリー、共感的)を選び、AI提案を確認して投稿するだけです。

${lead.Industry}業界の施設にとってのメリット:
• 1件の返信あたり15分以上の時間節約
• レビューへの返信漏れをゼロに
• 一貫性のあるプロフェッショナルなコミュニケーション維持
• 無料プラン: 月5回まで返信を試せます(リスクなし)

今週、10分ほどのお電話で${lead.Name}様にお役立ていただけるかご確認いただけますでしょうか?

ご自身でお試しいただくこともできます: https://review-reply.ai/ja

よろしくお願いいたします。
[お名前]
Review Reply AI

---
コンタクトフォーム: https://${lead['Contact URL']}
`;
}

// Main execution
function main() {
  const csvPath = path.join(__dirname, 'sales-leads.csv');

  if (!fs.existsSync(csvPath)) {
    console.error('Error: sales-leads.csv not found at', csvPath);
    process.exit(1);
  }

  const csvText = fs.readFileSync(csvPath, 'utf-8');
  const leads = parseCSV(csvText);

  console.log(`Found ${leads.length} leads\n`);
  console.log('='.repeat(80));
  console.log('\n');

  leads.forEach((lead, index) => {
    const email = generateEmail(lead);
    console.log(email);

    if (index < leads.length - 1) {
      console.log('\n');
      console.log('='.repeat(80));
      console.log('\n');
    }
  });

  console.log('\n');
  console.log('='.repeat(80));
  console.log(`\nGenerated ${leads.length} outreach emails`);
  console.log('\nNOTE: These emails are for review only. No emails have been sent.');
  console.log('To send, copy the content and paste into your email client or contact form.\n');
}

main();
