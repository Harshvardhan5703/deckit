# Deckit Stream Viewer Assignment

A split-pane streaming viewer built with Next.js App Router and Redux that demonstrates Server-Sent Events (SSE), smooth auto-scroll, and flicker-free live preview.

## Features

- **Server-Sent Events**: Real-time streaming from mock SSE server
- **Split Pane View**: Raw markdown stream on left, live HTML preview on right
- **Smart Auto-scroll**: Follows newest content unless user scrolls up manually
- **Flicker-free Updates**: Only new content re-renders, existing content stays stable
- **State Management**: Redux Toolkit for predictable state management
- **Responsive UI**: Stays fluid even with high-frequency updates

## Quick Start

```bash
# Install dependencies
npm install

# Start the SSE server (Terminal 1)
npm run server

# Start the Next.js app (Terminal 2)
npm run dev
```

Visit `http://localhost:3000` and click "Start Stream" to begin streaming.

## Auto-scroll Logic

The auto-scroll system works through a combination of Redux state and scroll event handling:

### State Management
- `isUserScrolled`: Boolean flag tracking whether user has manually scrolled up
- Stored in Redux store for consistent state across components

### Scroll Detection Logic
1. **Automatic scrolling**: When `isUserScrolled` is `false`, both panes auto-scroll to bottom on new content
2. **User interaction detection**: Scroll event listeners detect when user scrolls up from bottom
3. **Tolerance zone**: 10px tolerance prevents accidental user-scroll flags from minor scroll adjustments
4. **Auto-reset**: When user scrolls back to bottom, auto-scroll re-enables after 2-second delay

### Implementation Details
- Uses `useRef` hooks for direct DOM manipulation of scroll positions
- `useCallback` prevents unnecessary re-renders during high-frequency updates  
- Cleanup timeouts prevent memory leaks

## State Architecture

### Redux Store Structure
```typescript
interface StreamState {
  content: string;           // Accumulated markdown content
  status: 'idle' | 'running' | 'complete' | 'error';
  isUserScrolled: boolean;   // Auto-scroll control flag
}
```

### State Lives In:
- **Redux Store**: All application state (content, status, scroll behavior)
- **Component Refs**: DOM element references for scroll manipulation
- **Local timeouts**: Temporary scroll reset timers


## Browser Compatibility

Tested in Chrome, Firefox, and Edge. Uses standard web APIs:
- EventSource (SSE)
- Standard scroll events
- CSS Flexbox
- ES6+ features transpiled by Next.js