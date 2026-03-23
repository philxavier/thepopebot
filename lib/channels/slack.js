import { ChannelAdapter } from './base.js';
import {
  sendMessage,
  addReaction,
  verifySlackSignature,
  downloadFile,
  startTypingIndicator,
} from '../tools/slack.js';
import { isWhisperEnabled, transcribeAudio } from '../tools/openai.js';

class SlackAdapter extends ChannelAdapter {
  constructor(botToken) {
    super();
    this.botToken = botToken;
  }

  /**
   * Parse a Slack webhook event into normalized message data.
   * Handles: text, files (images/documents), voice (if transcription enabled).
   * Returns null if the event should be ignored.
   */
  async receive(request) {
    const { SLACK_SIGNING_SECRET, SLACK_CHANNEL_ID } = process.env;

    // Verify signature (required for security)
    if (!SLACK_SIGNING_SECRET) {
      console.error('[slack] SLACK_SIGNING_SECRET not configured — rejecting webhook');
      return null;
    }

    const timestamp = request.headers.get('x-slack-request-timestamp');
    const signature = request.headers.get('x-slack-signature');
    const rawBody = await request.text();

    if (!verifySlackSignature(SLACK_SIGNING_SECRET, timestamp, rawBody, signature)) {
      console.error('[slack] Invalid signature');
      return null;
    }

    const body = JSON.parse(rawBody);

    // Handle URL verification challenge (one-time setup)
    if (body.type === 'url_verification') {
      return { challenge: body.challenge }; // Special response handled by API route
    }

    const event = body.event;
    if (!event || event.type !== 'message' || event.subtype === 'bot_message') {
      return null; // Ignore non-message events and bot messages
    }

    // Security: only accept messages from configured channel (if set)
    if (SLACK_CHANNEL_ID && event.channel !== SLACK_CHANNEL_ID) {
      return null;
    }

    const channel = event.channel;
    const threadId = event.thread_ts || event.ts; // Use thread_ts for threading, fall back to message ts
    let text = event.text || '';
    const attachments = [];

    // Handle file attachments
    if (event.files && event.files.length > 0) {
      for (const file of event.files) {
        try {
          const { buffer } = await downloadFile(this.botToken, file.url_private);

          // Categorize by MIME type
          if (file.mimetype && file.mimetype.startsWith('image/')) {
            attachments.push({
              category: 'image',
              mimeType: file.mimetype,
              data: buffer,
            });
          } else if (file.mimetype && file.mimetype.startsWith('audio/')) {
            // Transcribe audio if Whisper is enabled
            if (isWhisperEnabled()) {
              try {
                const transcribed = await transcribeAudio(buffer, file.name);
                text = text ? `${text}\n\n[Audio transcription]: ${transcribed}` : transcribed;
              } catch (err) {
                console.error('Failed to transcribe audio:', err);
                text = text ? `${text}\n\n[Audio file attached but transcription failed]` : '[Audio file]';
              }
            } else {
              text = text ? `${text}\n\n[Audio file - transcription not enabled]` : '[Audio file]';
            }
          } else {
            // Other files (PDFs, documents, etc.)
            attachments.push({
              category: 'document',
              mimeType: file.mimetype || 'application/octet-stream',
              data: buffer,
            });
          }
        } catch (err) {
          console.error(`Failed to download file ${file.id}:`, err);
        }
      }
    }

    // Nothing actionable
    if (!text && attachments.length === 0) return null;

    return {
      threadId,
      text: text || '',
      attachments,
      metadata: {
        channel,
        ts: event.ts,
        thread_ts: threadId,
      },
    };
  }

  async acknowledge(metadata) {
    // Add "eyes" emoji reaction to show we received the message
    await addReaction(this.botToken, metadata.channel, metadata.ts, 'eyes').catch(() => {});
  }

  startProcessingIndicator(metadata) {
    // Slack doesn't have typing indicators in the same way as Telegram
    // Could add a "thinking" reaction and remove it later
    return startTypingIndicator(this.botToken, metadata.channel);
  }

  async sendResponse(threadId, text, metadata) {
    // Send message in thread (using thread_ts)
    await sendMessage(this.botToken, metadata.channel, text, metadata.thread_ts);
  }

  get supportsStreaming() {
    return false;
  }
}

export { SlackAdapter };
