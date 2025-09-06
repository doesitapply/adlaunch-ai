# AI Service Configuration

AdLaunch.ai uses a configurable AI service that automatically detects and uses available AI providers.

## Supported AI Providers

### 1. OpenAI (Recommended)
- **Model**: GPT-4o-mini
- **Features**: High-quality ad copy generation
- **Setup**: Get API key from [platform.openai.com](https://platform.openai.com)
- **Environment Variable**: `OPENAI_API_KEY`

### 2. Google AI (Alternative)
- **Model**: Gemini 1.5 Flash
- **Features**: Fast, cost-effective ad copy generation
- **Setup**: Get API key from [ai.google.dev](https://ai.google.dev)
- **Environment Variable**: `GOOGLE_API_KEY`

### 3. Fallback (No API Key Required)
- **Features**: Basic headline generation using company name
- **Use Case**: Development and testing without API costs

## Configuration Priority

The AI service automatically selects providers in this order:
1. **OpenAI** (if `OPENAI_API_KEY` is set)
2. **Google AI** (if `GOOGLE_API_KEY` is set)
3. **Fallback** (if no API keys are available)

## Testing AI Configuration

Check which AI provider is active:

```bash
curl http://localhost:3000/api/ai-status
```

Response:
```json
{
  "provider": "openai",
  "configured": true,
  "availableProviders": {
    "openai": true,
    "google": true,
    "fallback": true
  },
  "environment": {
    "nodeEnv": "development",
    "hasOpenAI": true,
    "hasGoogle": true
  }
}
```

## Environment Variables

Add at least one AI provider to your `.env.local`:

```bash
# OpenAI (Recommended)
OPENAI_API_KEY=sk-proj-your-openai-api-key-here

# Google AI (Alternative)
GOOGLE_API_KEY=AIzaSy-your-google-api-key-here
```

## API Usage

The AI service is used automatically in these endpoints:
- `POST /api/free-trial` - Generates headlines for free trial
- `POST /api/generate-prospect` - Generates headlines with AI

## Fallback Behavior

If no AI providers are configured, the service will:
- Use company name-based headlines
- Generate placeholder ad images
- Still function for testing and development

## Cost Considerations

- **OpenAI**: ~$0.0015 per request (GPT-4o-mini)
- **Google AI**: ~$0.0005 per request (Gemini 1.5 Flash)
- **Fallback**: Free (no API calls)

## Switching Providers

To switch AI providers:
1. Remove the current API key from `.env.local`
2. Add the new API key
3. Restart the development server
4. Check `/api/ai-status` to confirm the change
