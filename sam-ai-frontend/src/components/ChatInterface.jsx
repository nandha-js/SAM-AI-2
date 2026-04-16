import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Keyboard } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function ChatInterface({ messages, onSendMessage, isProcessing }) {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);

  const [recognition, setRecognition] = useState(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  // Setup Web Speech API for Speech-to-Text
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        onSendMessage(transcript); // auto send upon speech end
        setInputText('');
      };

      rec.onstart = () => setIsRecording(true);
      rec.onend = () => setIsRecording(false);
      rec.onerror = (e) => {
         console.error("Speech Recognition Error", e.error);
         setIsRecording(false);
      };
      setRecognition(rec);
    } else {
      console.warn("Web Speech API is not supported in this browser.");
    }
  }, [onSendMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const toggleRecording = () => {
    if (!recognition) return;
    
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  return (
    <>
      <div className="chat-header">
        <h1>
          SAM Assistant
          <span className="status-dot"></span>
        </h1>
      </div>

      <div className="chat-history">
        {messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.sender}`}>
            <ReactMarkdown>{msg.text}</ReactMarkdown>
          </div>
        ))}
        {isProcessing && (
          <div className="message ai typing-indicator-container">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <div className="mic-container">
          {isRecording && (
            <>
              <div className="mic-ripple ripple-1"></div>
              <div className="mic-ripple ripple-2"></div>
              <div className="mic-ripple ripple-3"></div>
            </>
          )}
          <button 
            className={`mic-button ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
            title="Speech to Text"
          >
            <Mic size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="text-input-wrapper">
          <input
            type="text"
            className="text-input"
            placeholder="Type your message here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isProcessing}
          />
          {inputText && (
            <button type="submit" className="send-button" disabled={!inputText.trim() || isProcessing}>
              <Send size={18} />
            </button>
          )}
        </form>
      </div>
    </>
  );
}
