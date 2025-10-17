# Tyler - Multipurpose AI Chatbot

## Overview
Tyler is a sophisticated AI chatbot application with a witty, sassy personality. It aggregates multiple AI models (GPT-5, Claude Sonnet 4, Gemini 2.5, Grok 2) and provides a mobile-first, dark-mode-only interface inspired by the Grok app.

## Project Goals
Build a production-ready AI chatbot with:
- Multi-model AI aggregation (GPT, Claude, Gemini, Grok)
- Search-based chat memory for word-for-word recall
- Premium tier with advanced models
- Image analysis capabilities
- Mobile-optimized, Grok-inspired UI
- Tyler's distinctive witty personality

## Current State
**Phase**: MVP Development - Frontend Complete
**Status**: Schema defined, all frontend components built with exceptional design quality

## Recent Changes (2025-10-17)
- ✅ Created complete database schema with users, conversations, messages
- ✅ Generated electric blue glowing T logo
- ✅ Configured dark mode design system with Grok-inspired colors
- ✅ Built authentication (signup/login) with password-only (no email)
- ✅ Created chat interface with message bubbles, typing indicators
- ✅ Implemented model selector with premium/free tier distinction
- ✅ Built memory search interface with keyword highlighting
- ✅ Created premium upgrade modal and Stripe subscription flow
- ✅ Developed profile page with user stats
- ✅ Added conversations list view
- ✅ Mobile-first responsive design throughout

## User Preferences
- **Design**: Dark mode only, Grok app-inspired UI
- **Typography**: Inter for text, JetBrains Mono for code
- **Branding**: Electric blue (#00D4FF) as primary color
- **Mobile-First**: Optimized for mobile with touch-friendly interactions
- **No Emails**: Authentication uses username + password only

## Project Architecture

### Frontend (React + TypeScript)
**Pages:**
- `/auth` - Login/signup with animated Tyler logo
- `/` - Main chat interface
- `/subscribe` - Stripe subscription checkout
- Memory search, profile, conversations (in-app views)

**Key Components:**
- `ChatMessage` - Message bubbles with Tyler/user distinction
- `ChatInput` - Multi-line input with image upload
- `ModelSelector` - Horizontal scrolling model picker
- `PremiumModal` - Upgrade flow with feature list
- `TypingIndicator` - Animated "Tyler is cooking..." states

**Design System:**
- Electric blue primary (#00D4FF / hsl(200 100% 55%))
- Premium gold for premium tier (#EAB308 / hsl(45 93% 58%))
- Dark background (hsl(240 8% 10%))
- Card backgrounds (hsl(240 5% 14%))
- Muted text (hsl(0 0% 65%))

### Backend (Express + PostgreSQL)
**Database Tables:**
- `users` - Username, password, premium status, Stripe IDs
- `conversations` - User's chat sessions
- `messages` - All chat messages with model tracking

**Planned API Routes:**
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Authenticate
- `GET /api/auth/me` - Current user
- `POST /api/conversations` - New chat
- `GET /api/conversations/:id/messages` - Chat history
- `POST /api/chat` - Send message, get AI response
- `GET /api/memory/search?q=` - Keyword search in messages
- `POST /api/get-or-create-subscription` - Stripe subscription
- `POST /api/upload` - Image upload for analysis

### AI Integration
**Models Configured:**
- **Free Tier**: GPT-4o, Claude 3.7, Gemini 2.5 Flash
- **Premium Tier**: GPT-5, Claude Sonnet 4, Gemini 2.5 Pro, Grok 2

**API Keys (via Replit Secrets):**
- `OPENAI_API_KEY` - GPT models
- `ANTHROPIC_API_KEY` - Claude models
- `GEMINI_API_KEY` - Gemini models
- `XAI_API_KEY` - Grok models
- `STRIPE_SECRET_KEY` & `VITE_STRIPE_PUBLIC_KEY` - Payments

### Tyler's Personality System
Tyler's witty, sassy personality will be implemented through:
1. System prompts emphasizing personality traits
2. Grok and GPT-5 as base personality models
3. Custom typing indicators ("Tyler is cooking...", "Tyler's pondering...")
4. Sassy empty states and error messages
5. Anticipatory conversation starters

## Data Model

### User
```typescript
{
  id: string (UUID)
  username: string (unique)
  password: string (hashed)
  isPremium: boolean
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  createdAt: timestamp
}
```

### Conversation
```typescript
{
  id: string (UUID)
  userId: string
  title: string
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Message
```typescript
{
  id: string (UUID)
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  model?: AIModel
  hasImage: boolean
  imageUrl?: string
  createdAt: timestamp
}
```

## Next Steps
1. **Backend Implementation** - Build all API endpoints, AI model routing, database storage
2. **Tyler Personality** - Craft system prompts for witty, sassy responses
3. **Image Analysis** - Implement vision model integration
4. **Memory Search** - Build keyword-based search across all messages
5. **Stripe Integration** - Complete subscription flow
6. **Testing** - E2E tests for chat, memory search, premium upgrade

## Known Issues
None yet - frontend built, backend pending

## Dependencies
- **Frontend**: React, TanStack Query, Wouter, Shadcn UI, Tailwind
- **Backend**: Express, Drizzle ORM, Neon PostgreSQL
- **AI SDKs**: OpenAI, Anthropic, Google GenAI, xAI (via OpenAI SDK)
- **Payments**: Stripe
- **Images**: File upload + cloud storage (TBD)
