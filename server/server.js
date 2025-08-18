const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;

// Sample markdown content to stream from llm ofc, have increased its length so that we have longer time to observe
const sampleContent = `# Advanced Streaming Demo

This is a **comprehensive live streaming** demonstration of markdown content with extended duration to showcase auto-scroll functionality.

## Core Features

- Server-Sent Events (SSE) implementation
- Real-time markdown rendering
- Intelligent auto-scroll functionality
- Flicker-free content updates
- User scroll state management
- Smooth streaming experience

### Implementation Details

\`\`\`javascript
const eventSource = new EventSource('/api/stream');
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received chunk:', data);
  updateContent(data.content);
};

eventSource.onerror = (error) => {
  console.error('Stream error:', error);
  handleStreamError();
};
\`\`\`

## Extended Feature List

1. **Auto-scroll Management**
   - Detects user scroll position
   - Maintains scroll lock when user scrolls up
   - Resumes auto-scroll when user returns to bottom

2. **Content Processing**
   - Chunks content into manageable pieces
   - Processes markdown in real-time
   - Handles various markdown elements seamlessly

3. **Error Handling**
   - Graceful connection management
   - Automatic reconnection capabilities
   - User-friendly error states

- Real-time content streaming
- Markdown to HTML conversion
- Cross-browser compatibility
- Mobile-responsive design
- Performance optimized rendering

> This extended blockquote demonstrates
> how streaming content can include
> various markdown elements while
> maintaining smooth performance and
> proper auto-scrolling behavior even
> with longer content streams.

## Enhanced Tables

| Feature | Status | Performance | Notes |
|---------|--------|-------------|-------|
| SSE | ✅ Working | Excellent | Real-time updates |
| Markdown | ✅ Working | Very Good | Live parsing |
| Auto-scroll | ✅ Working | Excellent | Smart detection |
| Mobile Support | ✅ Working | Good | Responsive design |
| Error Handling | ✅ Working | Excellent | Graceful degradation |

### Technical Architecture

The streaming system is built on a robust architecture that handles:

**Frontend Components:**
- React hooks for state management
- Redux for global state synchronization
- Ref-based DOM manipulation for scroll control
- Event-driven update mechanisms

**Backend Implementation:**
- Node.js HTTP server with SSE support
- CORS-enabled cross-origin requests
- Chunked content delivery system
- Connection lifecycle management

### Performance Considerations

When implementing streaming interfaces, several factors contribute to optimal user experience:

**Chunk Size Optimization:**
- Balance between responsiveness and efficiency
- Consider network latency and bandwidth
- Optimize for both mobile and desktop users

**Memory Management:**
- Efficient content buffering strategies
- Garbage collection considerations
- DOM update optimization techniques

**User Experience Patterns:**
- Predictable streaming behavior
- Clear visual feedback systems
- Intuitive scroll lock mechanisms

## Advanced Use Cases

### Real-time Documentation

Streaming markdown is particularly useful for:
- Live documentation updates
- Interactive tutorials and guides
- Real-time collaborative editing
- Dynamic content generation

### Integration Scenarios

\`\`\`typescript
interface StreamData {
  status: 'running' | 'complete' | 'error';
  content_type: string;
  content: string;
  metadata?: {
    timestamp: number;
    chunk_id: string;
    total_chunks?: number;
  };
}

class StreamManager {
  private eventSource: EventSource | null = null;
  
  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.eventSource = new EventSource(url);
      
      this.eventSource.onopen = () => resolve();
      this.eventSource.onerror = (error) => reject(error);
      this.eventSource.onmessage = (event) => {
        this.handleStreamData(JSON.parse(event.data));
      };
    });
  }
  
  private handleStreamData(data: StreamData): void {
    // Process incoming stream data
    this.updateUI(data.content);
    
    if (data.status === 'complete') {
      this.cleanup();
    }
  }
}
\`\`\`

## Extended Content Sections

### Section A: Methodology

The streaming approach provides several advantages over traditional request-response patterns. By maintaining persistent connections, we achieve lower latency and more responsive user interfaces. This is particularly beneficial for applications requiring real-time updates.

### Section B: Implementation Patterns

Different streaming patterns serve various use cases:

**Word-by-word streaming:** Ideal for typewriter effects and live transcription
**Sentence-based chunks:** Better for natural reading flow
**Paragraph streaming:** Optimal for document-style content

### Section C: Browser Compatibility

Modern browsers provide excellent support for Server-Sent Events:
- Chrome/Edge: Full support since version 6+
- Firefox: Native support since version 6+
- Safari: Complete implementation since version 5+
- Mobile browsers: Widespread support

## Error Recovery Mechanisms

\`\`\`javascript
function createResilientStream(url) {
  let retryCount = 0;
  const maxRetries = 3;
  
  function connect() {
    const eventSource = new EventSource(url);
    
    eventSource.addEventListener('error', () => {
      if (retryCount < maxRetries) {
        retryCount++;
        setTimeout(() => connect(), 1000 * retryCount);
      }
    });
    
    return eventSource;
  }
  
  return connect();
}
\`\`\`

### Monitoring and Analytics

Production streaming systems benefit from comprehensive monitoring:

- Connection success rates
- Average streaming duration
- User engagement metrics
- Error frequency analysis
- Performance bottleneck identification

## Security Considerations

When implementing streaming systems, security remains paramount:

**Input Validation:**
- Sanitize all streamed content
- Implement content filtering mechanisms
- Validate data structure integrity

**Connection Security:**
- Use HTTPS in production environments
- Implement proper authentication where needed
- Monitor for unusual connection patterns

### Scalability Planning

Large-scale streaming requires careful architecture:

**Load Balancing:**
- Distribute connections across multiple servers
- Implement sticky session management
- Plan for horizontal scaling scenarios

**Resource Management:**
- Monitor memory usage patterns
- Implement connection pooling
- Optimize for concurrent users

## Future Enhancements

Potential improvements to the streaming system:

1. **Bidirectional Communication**
   - WebSocket integration for two-way streams
   - Real-time collaboration features
   - Interactive content modification

2. **Advanced Rendering**
   - Syntax highlighting for code blocks
   - Mathematical formula rendering
   - Rich media content support

3. **Performance Optimization**
   - Virtual scrolling for large documents
   - Incremental DOM updates
   - Background prefetching mechanisms

## Conclusion

This extended streaming demonstration showcases the power and flexibility of Server-Sent Events for creating responsive, real-time user interfaces. The combination of smooth content delivery, intelligent auto-scrolling, and robust error handling creates an optimal user experience for streaming markdown content.

The system provides a solid foundation for building more complex streaming applications while maintaining simplicity and reliability in the core implementation.
`;

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === '/stream' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    let index = 0;
    const words = sampleContent.split(' ');
    
    const sendChunk = () => {
      if (index < words.length) {
        const chunk = words.slice(index, index + 3).join(' ') + ' ';
        const data = {
          status: 'running',
          content_type: 'html_stream',
          content: chunk
        };
        
        res.write(`data: ${JSON.stringify(data)}\n\n`);
        index += 3;
        
       
        setTimeout(sendChunk, Math.random() * 150 + 50);
      } else {
      
        const completeData = {
          status: 'complete',
          content_type: 'stream',
          content: 'Stream completed successfully!'
        };
        res.write(`data: ${JSON.stringify(completeData)}\n\n`);
        res.end();
      }
    };

   
    setTimeout(sendChunk, 100);

    req.on('close', () => {
      res.end();
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`SSE Server running on http://localhost:${PORT}`);
  console.log(`Stream endpoint: http://localhost:${PORT}/stream`);
});