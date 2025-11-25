# TunEdu Chatbot - Gemini API Setup

## Getting Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Get API Key" or "Create API Key"
4. Copy your API key

## Setting Up the API Key

1. Open `src/environments/environment.ts`
2. Replace the empty string with your API key:

```typescript
export const environment = {
  production: false,
  geminiApiKey: 'YOUR_API_KEY_HERE' // Paste your key here
};
```

3. Save the file

## Security Note

⚠️ **IMPORTANT**: Never commit your API key to version control!

The environment file is already in `.gitignore` to prevent accidental commits.

## Chatbot Features

### Lesson Chatbot
- Available on every lesson detail page
- Context-aware: knows the lesson title, summary, and subject
- Helps students understand lesson content
- Provides hints for exercises without giving away answers
- Redirects off-topic questions back to the lesson

### Dashboard Chatbot
- Available on the main dashboard
- Helps users navigate the platform
- Recommends lessons based on user needs
- Provides information about available subjects
- Answers general platform questions

## Usage

1. Click the 💬 button in the bottom-right corner
2. Type your question in French
3. Press Enter or click 📤 to send
4. The AI assistant will respond based on the current context
5. Click 🗑️ to clear conversation history
6. Click ✕ to close the chat window

## API Limits

Google Gemini free tier includes:
- 60 requests per minute
- 1,500 requests per day

For production use, consider upgrading to a paid plan.

## Troubleshooting

**Chat not responding?**
- Check that your API key is correctly set in `environment.ts`
- Verify your internet connection
- Check browser console for error messages
- Ensure you haven't exceeded API rate limits

**Wrong context?**
- The chatbot automatically detects whether you're on a lesson page or dashboard
- Clear your browser cache if context seems incorrect
