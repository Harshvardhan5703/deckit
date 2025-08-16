const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;

// Sample markdown content to stream from llm ofc
const sampleContent = `# Streaming Demo

This is a **live streaming** demonstration of markdown content.

## Features

- Server-Sent Events (SSE)
- Real-time rendering
- Auto-scroll functionality
- Flicker-free updates

### Code Example

\`\`\`javascript
const eventSource = new EventSource('/api/stream');
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(data);
};
\`\`\`

## Lists Work Too

1. First item
2. Second item  
3. Third item

- Bullet point one
- Bullet point two
- Bullet point three

> This is a blockquote that demonstrates
> how streaming content can include
> various markdown elements.

## Tables

| Feature | Status |
|---------|--------|
| SSE | ✅ Working |
| Markdown | ✅ Working |
| Auto-scroll | ✅ Working |

### More Content

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

**Bold text** and *italic text* work perfectly in the stream.

## Final Section

This completes our streaming demonstration. The content should have rendered smoothly with proper auto-scrolling behavior.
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