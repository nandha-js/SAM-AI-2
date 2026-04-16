import React, { useState } from 'react';
import AvatarSection from './components/AvatarSection';
import ChatInterface from './components/ChatInterface';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm SAM, your AI assistant. How can I help you today?", sender: 'ai' }
  ]);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSendMessage = async (text) => {
    // Add user message
    const newUserMsg = { id: Date.now(), text, sender: 'user' };
    setMessages(prev => [...prev, newUserMsg]);
    setIsProcessing(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      const data = await response.json();
      
      setIsProcessing(false);
      const newAiMsg = { id: Date.now() + 1, text: data.reply, sender: 'ai' };
      setMessages(prev => [...prev, newAiMsg]);

      // Native Browser Web Speech API (Text-to-Speech)
      if (data.reply) {
        setIsAiSpeaking(true);
        // Stripping out markdown asterisks from the text before speaking
        const plainText = data.reply.replace(/[*#]/g, '');
        const utterance = new SpeechSynthesisUtterance(plainText);

        const voices = window.speechSynthesis.getVoices();
        // Look for a pleasing voice, specifically English and ideally female
        const preferredVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Female') || v.name.includes('Natural') || v.name.includes('Google'))) || voices[0];
        
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.rate = 1.05;
        utterance.pitch = 1.1;

        utterance.onend = () => {
          setIsAiSpeaking(false);
        };
        utterance.onerror = (e) => {
          console.error("Speech Synthesis Error:", e);
          setIsAiSpeaking(false);
        };

        window.speechSynthesis.cancel(); // Stop any current speech
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error("Failed to fetch response:", error);
      setIsProcessing(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, text: "Sorry, I couldn't connect to my brain. Is the backend running?", sender: 'ai' }]);
    }
  };

  return (
    <div className="app-container">
      {/* Left Side: Avatar and Visualizer */}
      <div className="left-panel">
        <AvatarSection isSpeaking={isAiSpeaking} />
      </div>

      {/* Right Side: Chat Interface */}
      <div className="right-panel">
        <ChatInterface 
          messages={messages} 
          onSendMessage={handleSendMessage}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
}

export default App;
