import crypto from 'crypto';

/**
 * Send a message to a Slack channel or thread.
 * @param {string} botToken - Slack bot token
 * @param {string} channel - Channel ID or thread_ts
 * @param {string} text - Message text (markdown supported)
 * @param {string} [thread_ts] - Thread timestamp (for threading)
 * @returns {Promise<object>} Slack API response
 */
export async function sendMessage(botToken, channel, text, thread_ts = null) {
  const payload = {
    channel,
    text,
    mrkdwn: true,
  };

  if (thread_ts) {
    payload.thread_ts = thread_ts;
  }

  const response = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error}`);
  }

  return data;
}

/**
 * Add a reaction emoji to a message.
 * @param {string} botToken - Slack bot token
 * @param {string} channel - Channel ID
 * @param {string} timestamp - Message timestamp
 * @param {string} [emoji='eyes'] - Emoji name (without colons)
 */
export async function addReaction(botToken, channel, timestamp, emoji = 'eyes') {
  const response = await fetch('https://slack.com/api/reactions.add', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      channel,
      timestamp,
      name: emoji,
    }),
  });

  const data = await response.json();
  if (!data.ok && data.error !== 'already_reacted') {
    console.error(`Failed to add reaction: ${data.error}`);
  }
}

/**
 * Verify Slack webhook signature for security.
 * @param {string} signingSecret - Slack app signing secret
 * @param {string} timestamp - X-Slack-Request-Timestamp header
 * @param {string} body - Raw request body
 * @param {string} signature - X-Slack-Signature header
 * @returns {boolean}
 */
export function verifySlackSignature(signingSecret, timestamp, body, signature) {
  if (!signingSecret || !timestamp || !signature) return false;

  // Reject old requests (prevent replay attacks)
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp)) > 60 * 5) {
    return false;
  }

  const baseString = `v0:${timestamp}:${body}`;
  const hmac = crypto.createHmac('sha256', signingSecret);
  hmac.update(baseString);
  const computedSignature = `v0=${hmac.digest('hex')}`;

  return crypto.timingSafeEqual(
    Buffer.from(computedSignature),
    Buffer.from(signature)
  );
}

/**
 * Download a file from Slack.
 * @param {string} botToken - Slack bot token
 * @param {string} url - File URL from Slack
 * @returns {Promise<{buffer: Buffer, filename: string}>}
 */
export async function downloadFile(botToken, url) {
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${botToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download file: ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const filename = url.split('/').pop() || 'file';

  return { buffer, filename };
}

/**
 * Start a typing indicator in a channel (returns stop function).
 * Note: Slack doesn't have a persistent typing indicator like Telegram.
 * This is a no-op but matches the interface.
 * @param {string} botToken - Slack bot token
 * @param {string} channel - Channel ID
 * @returns {Function} Stop function (no-op)
 */
export function startTypingIndicator(botToken, channel) {
  // Slack doesn't support typing indicators in the same way
  // Could use a "thinking..." message and delete it later if needed
  return () => {};
}
