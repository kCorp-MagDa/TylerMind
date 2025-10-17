# Tyler AI Chatbot - Design Guidelines

## Design Approach
**Reference-Based: Grok Mobile App** - Following user's explicit requirement for UI "almost exactly like the grok mobile app" with mandatory dark mode throughout.

## Core Design Principles
1. **Conversation-First**: Chat interface is the primary experience, with features accessible without disrupting conversation flow
2. **Intelligence Visible**: UI subtly communicates Tyler's personality and capabilities
3. **Effortless Multimodality**: Seamless transitions between text, images, video, and code
4. **Premium Distinction**: Clear visual hierarchy between free and premium features

## Color Palette

### Dark Mode (Mandatory)
- **Background Layers**: 
  - Primary: 9 8% 10% (deep charcoal)
  - Secondary: 240 5% 14% (elevated surfaces)
  - Tertiary: 240 4% 18% (cards, modals)
- **Brand Colors**:
  - Electric Blue (Tyler's identity): 200 100% 55% (glowing effect for logo, accents)
  - Premium Gold: 45 93% 58% (premium tier indicators)
- **Text Colors**:
  - Primary: 0 0% 95% (main content)
  - Secondary: 0 0% 65% (metadata, timestamps)
  - Muted: 0 0% 45% (placeholders, disabled states)
- **Semantic Colors**:
  - Success: 142 76% 36%
  - Warning: 38 92% 50%
  - Error: 0 84% 60%
  - Info: 200 100% 55% (matches brand)

## Typography
**Fonts**: System fonts (SF Pro for iOS, Roboto for Android) for native feel
- **Display**: 28px/32px, Weight 700 (onboarding, empty states)
- **Headline**: 20px/24px, Weight 600 (section headers, model names)
- **Body**: 16px/22px, Weight 400 (chat messages, descriptions)
- **Caption**: 13px/18px, Weight 500 (timestamps, metadata)
- **Code**: SF Mono/JetBrains Mono, 14px/20px (code blocks)

## Layout System
**Spacing Units**: 4, 8, 12, 16, 24, 32px
- Screen Padding: 16px horizontal, safe area insets for top/bottom
- Message Bubbles: 12px vertical, 16px horizontal padding
- Section Spacing: 24px between major sections
- Card Gaps: 12px in grids

## Component Library

### Navigation
**Bottom Tab Bar** (Grok-style):
- 5 tabs: Chat, Explore, Memory, Premium, Profile
- Icons with labels (active state: electric blue, inactive: muted)
- Height: 56px + safe area
- Floating appearance with subtle shadow

**Top Bar** (Chat Screen):
- Tyler logo (glowing T) left aligned
- Model selector center (GPT-4, Claude, Gemini badges)
- Settings icon right
- Height: 56px with bottom border

### Chat Interface
**Message Bubbles**:
- User: Right-aligned, electric blue background (200 100% 55% at 15% opacity), white text
- Tyler: Left-aligned, secondary background, 8px border-radius
- Max-width: 85% of screen
- Tail indicator on first message of sequence
- Timestamp below each bubble cluster

**Personality Indicators**:
- Subtle animated thinking dots when Tyler is generating
- Reaction emojis appear inline for personality moments
- "Tyler is typing..." with personality variants ("Tyler is cooking...", "Tyler's pondering...")

**Multimodal Content**:
- Images: Rounded corners (12px), full-width within bubble, tap to expand
- Videos: Inline player with custom controls matching dark theme
- Code blocks: Syntax highlighted, copy button top-right, language badge
- Web results: Card previews with favicon, title, snippet

### Input Area
**Multi-function Input Bar**:
- Text input with placeholder: "Chat with Tyler..." (grows up to 4 lines)
- Left icons: Image upload, Camera, Voice input
- Right: Model switcher (quick access), Send button (electric blue when active)
- Background: Tertiary with subtle glow when focused
- Bottom safe area padding

**Attachment Preview**:
- Thumbnail strip above input when files attached
- X button to remove, drag to reorder
- File type badges (IMAGE, VIDEO, PDF)

### Memory Search
**Search Interface**:
- Search bar at top: "Search everything Tyler remembers..."
- Filter chips: By Date, By Topic, Images, Code, Links
- Results: Chat excerpt cards with context highlight
- Infinite scroll with "Load more" threshold

### Model Selection
**Model Carousel** (Free vs Premium):
- Horizontal scroll cards showing model avatar, name, capabilities
- Premium badge (gold crown icon) on locked models
- Active model has electric blue border glow
- Tap to switch, hold for model details modal

### Premium Tier
**Upgrade Prompts**:
- Inline cards in chat suggesting premium features contextually
- Modal: Feature comparison table, pricing, "Upgrade" CTA
- Premium indicator: Persistent gold accent in top bar when subscribed

### Authentication
**Sign Up/Login**:
- Full-screen with Tyler logo animated at top (pulsing glow)
- Name input field (first screen)
- Password field (second screen) with strength indicator
- No email required - privacy-focused messaging
- Biometric option on subsequent logins

### Settings/Profile
**Profile Screen**:
- Tyler stats: Messages sent, memories stored, creative outputs
- Preferences: Personality intensity slider, language selection, voice settings
- Account: Name, password change, premium status
- About: Version, credits, privacy policy

## Animations
**Minimal & Purposeful**:
- Logo pulse on app launch (1 second)
- Message bubble slide-in (150ms ease-out)
- Model switch fade transition (200ms)
- Skeleton loaders for content fetch (no spinners)
- Haptic feedback on key interactions (send, model switch)

## Distinctive Elements
- **Glowing T Logo**: Electric blue (200 100% 55%) with outer glow effect, appears in top bar and splash screen
- **Personality Flourishes**: Random witty loading messages, occasional sass in empty states
- **Memory Threads**: Visual connection lines showing context recall in responses
- **Model Avatars**: Distinct colored circles for each AI model (GPT=green, Claude=orange, Gemini=purple, Grok=blue)

## Images
- **Onboarding**: Illustration of Tyler's T logo with electric particles (abstract, tech-forward)
- **Empty States**: Minimalist line art showing relevant feature (e.g., chat bubble for new conversation, search icon for memory)
- **Premium Upgrade**: Gradient background behind feature comparison (dark purple to electric blue)

This design creates a cohesive, personality-rich chatbot experience that feels premium, intelligent, and distinctly "Tyler" while maintaining the Grok mobile app's polished, dark-mode aesthetic.