"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { marked } from "marked";
import {
  RootState,
  appendContent,
  setStatus,
  setUserScrolled,
  resetStream,
} from "../../store";

export default function StreamViewer() {
  const dispatch = useDispatch();
  const { content, status, isUserScrolled } = useSelector(
    (state: RootState) => state.stream
  );

  const rawPaneRef = useRef<HTMLDivElement>(null);
  const previewPaneRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Auto-scroll logic
  const scrollToBottom = useCallback(
    (element: HTMLDivElement) => {
      if (!isUserScrolled) {
        element.scrollTop = element.scrollHeight;
      }
    },
    [isUserScrolled]
  );

  const handleScroll = useCallback(
    (element: HTMLDivElement) => {
      const { scrollTop, scrollHeight, clientHeight } = element;
     
      const isAtBottom = scrollHeight - scrollTop <= clientHeight + 5;

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      if (!isAtBottom && !isUserScrolled) {
        dispatch(setUserScrolled(true));
      }

      if (isAtBottom && isUserScrolled) {
        scrollTimeoutRef.current = setTimeout(() => {
          dispatch(setUserScrolled(false));
        }, 1000); 
      }
    },
    [isUserScrolled, dispatch]
  );

  // Auto-scroll effect 
  useEffect(() => {
  
    requestAnimationFrame(() => {
      if (rawPaneRef.current) {
        scrollToBottom(rawPaneRef.current);
      }
      if (previewPaneRef.current) {
        scrollToBottom(previewPaneRef.current);
      }
    });
  }, [content, scrollToBottom]);

  // Start streaming
  const startStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    dispatch(resetStream());
    dispatch(setStatus("running"));

    const eventSource = new EventSource("http://localhost:3001/stream");
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.status === "running" && data.content) {
          dispatch(appendContent(data.content));
        } else if (data.status === "complete") {
          dispatch(setStatus("complete"));
          eventSource.close();
        }
      } catch (error) {
        console.error("Error parsing SSE data:", error);
        dispatch(setStatus("error"));
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE error:", error);
      dispatch(setStatus("error"));
      eventSource.close();
    };
  }, [dispatch]);

  // Stop streaming
  const stopStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    dispatch(setStatus("idle"));
  }, [dispatch]);

  // Reset content
  const resetContent = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    dispatch(resetStream());
  }, [dispatch]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // Convert markdown to HTML
  const htmlContent = marked(content);

  return (
    <div>
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 flex gap-2">
        <div
          className={`flex gap-2 transition-opacity duration-300 ${
            status === "running" ? "opacity-30" : "opacity-100"
          }`}
        >
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed font-medium text-sm cursor-pointer transition-colors"
            onClick={startStream}
            disabled={status === "running"}
          >
            Start Stream
          </button>
          <button
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed font-medium text-sm transition-colors"
            onClick={stopStream}
            disabled={status === "idle"}
          >
            Stop Stream
          </button>
          <button
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 cursor-pointer font-medium text-sm transition-colors"
            onClick={resetContent}
          >
            Reset
          </button>
        </div>

       
        <div
          className={`px-2 py-2 rounded text-center align-middle text-xs font-medium ${
            status === "idle"
              ? "bg-gray-200 text-gray-700"
              : status === "running"
              ? "bg-green-100 text-green-800"
              : status === "complete"
              ? "bg-blue-100 text-blue-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>
      
      <div className="flex h-screen gap-0.5">
        <div className="flex-1 flex flex-col bg-white rounded shadow-sm">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-sm text-gray-700 rounded-t">
            Raw Stream (Markdown)
            {isUserScrolled && (
              <span className="text-gray-500 ml-2"> Scroll locked</span>
            )}
          </div>
          <div
            className="flex-1 overflow-y-auto p-4"
            ref={rawPaneRef}
            onScroll={(e) => handleScroll(e.currentTarget)}
          >
            <div className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-gray-800">
              {content}
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-white rounded shadow-sm">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-sm text-gray-700 rounded-t">
            Live Preview (HTML)
            {isUserScrolled && (
              <span className="text-gray-500 ml-2"> Scroll locked</span>
            )}
          </div>
          <div
            className="flex-1 overflow-y-auto p-4"
            ref={previewPaneRef}
            onScroll={(e) => handleScroll(e.currentTarget)}
          >
            <div
              className="preview-content leading-relaxed"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}