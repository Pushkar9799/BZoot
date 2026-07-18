import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Phone, Mail, Sparkles, Crown, ChevronDown } from 'lucide-react';
import { showSuccess, showError } from "@/utils/toastService";

interface Message {
  id: number;
  type: 'user' | 'bot';
  content: string;
  timestamp: string;
  isLanguageSelection?: boolean;
}

interface ConversationHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

type Language = 'english' | 'hinglish';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(true);
  const [conversationHistory, setConversationHistory] = useState<ConversationHistoryItem[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const GEMINI_API_KEY = 'AIzaSyDs0YxRy4nlh_iAcK3rSGidym3Q5tV8txw';

  const faqSuggestions: string[] = [
    "What is BZoot's replacement policy?",
    "How can I contact BZoot?",
    "What types of bags do you sell?",
    "How do I report a defective product?"
  ];

  const bzootContext = `
  You are a luxury concierge for BZoot, a premium bag brand specializing in various types of bags. Here's important company information:
  
  COMPANY DETAILS:
  - BZoot specializes in premium quality bags with sophisticated designs
  - Contact: Phone: 6269955297, Email: bzoot@gmail.com
  - Replacement policy: Covers manufacturing defects only, must report within 7 working days with parcel opening video
  
  REPLACEMENT POLICY DETAILS:
  - Only manufacturing defects are covered
  - Customer must report within 7 working days of receiving the product
  - A parcel opening video is required for authentication and verification
  - Contact 6269955297 or bzoot@gmail.com to initiate replacement process
  - No returns for change of mind, only manufacturing defects
  
  PRODUCT CATALOG - BZoot sells various types of premium bags:
  1. HANDBAGS - Luxury women's handbags, shoulder bags, tote bags
  2. LAPTOP BAGS - Professional laptop bags, laptop backpacks, laptop sleeves
  3. SLING BAGS - Crossbody sling bags, messenger bags, casual sling bags
  4. GYM BAGS - Sports bags, duffel bags, gym backpacks, fitness bags
  5. BACKPACKS - Travel backpacks, school bags, hiking backpacks
  6. TRAVEL BAGS - Luggage, travel duffel bags, weekend bags
  7. OFFICE BAGS - Professional briefcases, work bags, business bags
  8. CASUAL BAGS - Daily use bags, shopping bags, casual backpacks
  
  PRODUCT FEATURES:
  - Premium materials and sophisticated designs
  - Durable construction with quality zippers and hardware
  - Ergonomic designs for comfort
  - Water-resistant materials where applicable
  - Various colors and sizes available
  - Each piece represents exceptional quality and style
  
  BRAND POSITIONING:
  - Premium quality at affordable prices
  - Focus on functionality and style
  - Suitable for professionals, students, travelers, and fitness enthusiasts
  - Emphasis on durability and practical design
  
  TONE AND STYLE:
  - Professional yet warm and helpful
  - Use terms like "premium", "quality", "durable", "stylish"
  - Be helpful and informative about product features
  - Focus on meeting customer needs
  
  IMPORTANT INSTRUCTIONS:
  - Answer questions about ALL types of bags BZoot sells
  - Provide specific information about bag features and uses
  - Help customers find the right bag for their needs
  - If asked about unrelated topics, politely redirect to BZoot bag products and services
  - Always provide accurate contact information
  - Be specific about the replacement policy requirements
  `;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const openChat = (): void => {
    setIsOpen(true);
    if (messages.length === 0 && !language) {
      setMessages([{
        id: Date.now(),
        type: 'bot',
        content: 'Welcome to BZoot! 👑 Please select your preferred language:',
        timestamp: new Date().toISOString(),
        isLanguageSelection: true
      }]);
    }
  };

  const closeChat = (): void => {
    setIsOpen(false);
    setShowSuggestions(true);
  };

  const handleLanguageSelection = (selectedLang: Language): void => {
    setLanguage(selectedLang);
    const welcomeMessage = selectedLang === 'english' 
      ? "Excellent choice! I'm your **BZoot Bag Specialist**, here to assist you with our premium bag collection including handbags, laptop bags, sling bags, gym bags, and more. How may I help you today?"
      : "Bahut badhiya! Main aapka **BZoot Bag Specialist** hun, aapko hamare premium bag collection ke saath assist karne ke liye - handbags, laptop bags, sling bags, gym bags, aur bhi bahut kuch. Aaj main aapki kaise help kar sakta hun?";
    
    setMessages(prev => [
      ...prev.filter(msg => !msg.isLanguageSelection),
      {
        id: Date.now(),
        type: 'bot',
        content: welcomeMessage,
        timestamp: new Date().toISOString()
      }
    ]);
    setShowSuggestions(true);
    setConversationHistory([]);
  };

  const callGeminiAPI = async (userQuery: string, history: ConversationHistoryItem[]): Promise<string> => {
    if (!GEMINI_API_KEY) {
      console.error('Gemini API key not found. Please set VITE_GEMINI_API_KEY in your environment variables.');
      throw new Error('API key not configured');
    }

    try {
      const languageInstruction = language === 'hinglish' 
        ? "Please respond in Hinglish (Hindi-English mix) style. Mix Hindi and English naturally like: 'Haan main aapko help kar sakta hun with our premium bags.'"
        : "Please respond in English only.";

      const conversationContext = history.length > 0 
        ? `Previous conversation context:\n${history.slice(-6).map(msg => `${msg.role}: ${msg.content}`).join('\n')}\n\n`
        : '';

      const prompt = `${bzootContext}

${languageInstruction}

${conversationContext}Current User Question: "${userQuery}"

Instructions for response:
1. Answer the user's specific question accurately
2. If they ask about bags, mention relevant bag types from our catalog
3. Always include contact information (6269955297 or bzoot@gmail.com) when discussing policies or support
4. For product inquiries, be specific about features and use cases
5. Keep response concise but informative (2-4 sentences)
6. Use markdown formatting with ** for emphasis on key points
7. Stay focused on BZoot bags and services only

Provide a helpful, accurate response as BZoot's bag specialist:`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            topK: 40,
            topP: 0.8,
            maxOutputTokens: 500,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini API Error: ${response.status} - ${errorText}`);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
        return data.candidates[0].content.parts[0].text.trim();
      } else {
        console.error('Invalid response format from Gemini API:', data);
        throw new Error('Invalid response format from Gemini API');
      }
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  };

  const getFallbackResponse = (userQuery: string): string => {
    const responses: Record<Language, Record<string, string>> = {
      english: {
        policy: "Our **replacement policy** covers **manufacturing defects only**. You must report within **7 working days** with a **parcel opening video** for verification. Contact us at 📞**6269955297** or 📧**bzoot@gmail.com** to initiate the replacement process.",
        contact: "You can reach our support team at 📞**6269955297** or 📧**bzoot@gmail.com**. We're here to help with all your **BZoot bag needs** - whether it's handbags, laptop bags, sling bags, or gym bags.",
        bags: "BZoot offers a wide range of **premium bags** including **handbags, laptop bags, sling bags, gym bags, backpacks, travel bags, and office bags**. All our products feature **quality materials, durable construction, and stylish designs** perfect for every occasion.",
        laptop: "Our **laptop bags** collection includes professional laptop bags, laptop backpacks, and protective sleeves. Designed with **padded compartments, quality zippers, and ergonomic features** for professionals and students.",
        sling: "BZoot **sling bags** are perfect for daily use - featuring **crossbody designs, multiple compartments, and durable materials**. Great for casual outings, travel, and hands-free convenience.",
        gym: "Our **gym bags** and **duffel bags** are designed for fitness enthusiasts. Features include **water-resistant materials, separate shoe compartments, and sturdy construction** for all your workout needs.",
        defect: "To report a defective product, contact us within **7 working days** with a **parcel opening video**. Reach us at 📞**6269955297** or 📧**bzoot@gmail.com** for immediate assistance with the replacement process.",
        default: "I'm here to help you with **BZoot's premium bag collection** - including handbags, laptop bags, sling bags, gym bags, backpacks, and more. What specific bag type or information are you looking for?"
      },
      hinglish: {
        policy: "Hamari **replacement policy** sirf **manufacturing defects** cover karti hai. **7 working days** mein **parcel opening video** ke saath report karna hoga. Contact kariye 📞**6269955297** ya 📧**bzoot@gmail.com** par replacement ke liye.",
        contact: "Aap hamare support team se contact kar sakte hain 📞**6269955297** ya 📧**bzoot@gmail.com** par. Hum help karte hain sabhi **BZoot bag needs** mein - handbags, laptop bags, sling bags, gym bags ke saath.",
        bags: "BZoot mein aapko milenge **premium bags** ki wide range - **handbags, laptop bags, sling bags, gym bags, backpacks, travel bags, aur office bags**. Sabme **quality materials, durable construction, aur stylish designs** hain har occasion ke liye perfect.",
        laptop: "Hamare **laptop bags** collection mein hain professional laptop bags, laptop backpacks, aur protective sleeves. **Padded compartments, quality zippers, aur ergonomic features** ke saath designed hain professionals aur students ke liye.",
        sling: "BZoot **sling bags** daily use ke liye perfect hain - **crossbody designs, multiple compartments, aur durable materials** ke saath. Casual outings, travel, aur hands-free convenience ke liye great hain.",
        gym: "Hamare **gym bags** aur **duffel bags** fitness enthusiasts ke liye design kiye gaye hain. Features include **water-resistant materials, separate shoe compartments, aur sturdy construction** aapki sari workout needs ke liye.",
        defect: "Defective product report karne ke liye **7 working days** mein **parcel opening video** ke saath contact kariye 📞**6269955297** ya 📧**bzoot@gmail.com** par replacement ke liye immediate assistance.",
        default: "Main yahan hun aapki help ke liye **BZoot ke premium bag collection** ke saath - handbags, laptop bags, sling bags, gym bags, backpacks, aur bhi bahut kuch. Aap kaunse specific bag type ya information ke baare mein janna chahte hain?"
      }
    };
    
    const langResponses = responses[language || 'english'];
    const query = userQuery.toLowerCase();
    
    if (query.includes('policy') || query.includes('replacement') || query.includes('return') || query.includes('exchange')) {
      return langResponses.policy;
    } else if (query.includes('contact') || query.includes('phone') || query.includes('email') || query.includes('call') || query.includes('support')) {
      return langResponses.contact;
    } else if (query.includes('laptop') || query.includes('computer') || query.includes('office work')) {
      return langResponses.laptop;
    } else if (query.includes('sling') || query.includes('crossbody') || query.includes('messenger')) {
      return langResponses.sling;
    } else if (query.includes('gym') || query.includes('fitness') || query.includes('sport') || query.includes('workout') || query.includes('duffel')) {
      return langResponses.gym;
    } else if (query.includes('bag') || query.includes('product') || query.includes('sell') || query.includes('collection') || query.includes('types') || query.includes('handbag') || query.includes('backpack')) {
      return langResponses.bags;
    } else if (query.includes('defect') || query.includes('report') || query.includes('problem') || query.includes('issue') || query.includes('damage') || query.includes('faulty')) {
      return langResponses.defect;
    } else {
      return langResponses.default;
    }
  };

  const generateResponse = async (userQuery: string): Promise<string> => {
    try {
      // Try Gemini API first
      const response = await callGeminiAPI(userQuery, conversationHistory);
      
      // Update conversation history
      setConversationHistory(prev => [
        ...prev.slice(-8), // Keep last 8 exchanges for context
        { role: 'user', content: userQuery },
        { role: 'assistant', content: response }
      ]);
      
      return response;
    } catch (error) {
      console.error('Error generating response:', error);
      
      // Update conversation history even for fallback
      const fallbackResponse = getFallbackResponse(userQuery);
      setConversationHistory(prev => [
        ...prev.slice(-8),
        { role: 'user', content: userQuery },
        { role: 'assistant', content: fallbackResponse }
      ]);
      
      return fallbackResponse;
    }
  };

  const handleSendMessage = async (messageText: string = inputValue): Promise<void> => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setShowSuggestions(false);
    setIsLoading(true);
    setIsTyping(true);

    // Realistic typing delay based on message complexity
    const baseDelay = 1000;
    const lengthDelay = Math.min(messageText.length * 30, 2000);
    const typingDelay = baseDelay + lengthDelay;
    
    setTimeout(async () => {
      try {
        const botResponse = await generateResponse(messageText);
        
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'bot',
          content: botResponse,
          timestamp: new Date().toISOString()
        }]);
      } catch (error) {
        console.error('Error in handleSendMessage:', error);
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'bot',
          content: language === 'english' 
            ? "I apologize, but I'm having technical difficulties. Please contact us directly at 📞**6269955297** or 📧**bzoot@gmail.com** for assistance."
            : "Maaf kijiye, technical issue aa rahi hai. Please directly contact kariye 📞**6269955297** ya 📧**bzoot@gmail.com** par assistance ke liye.",
          timestamp: new Date().toISOString()
        }]);
      } finally {
        setIsLoading(false);
      }
    }, typingDelay);
  };

  const formatMessage = (content: string): string => {
    return content.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-amber-600">$1</strong>');
  };

  const handleSuggestionClick = (suggestion: string): void => {
    handleSendMessage(suggestion);
  };

  const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-3 p-4 bg-gradient-to-r from-white/95 to-amber-50/95 backdrop-blur-xl rounded-2xl border border-amber-200/50 shadow-lg">
      <div className="flex space-x-1">
        <div className="w-2.5 h-2.5 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full animate-bounce"></div>
        <div className="w-2.5 h-2.5 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full animate-bounce delay-75"></div>
        <div className="w-2.5 h-2.5 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full animate-bounce delay-150"></div>
      </div>
      <span className="text-sm text-gray-600 font-medium">Specialist is typing...</span>
    </div>
  );

  return (
    <>
      {/* Floating Chat Icon */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={openChat}
          className="relative group bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:via-amber-600 hover:to-amber-700 text-white p-4 rounded-full shadow-2xl transform hover:scale-110 transition-all duration-300 border-2 border-white/20"
        >
          <MessageCircle size={28} strokeWidth={2} className="drop-shadow-sm" />
          
          {/* Crown Badge */}
          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-full h-8 w-8 flex items-center justify-center animate-pulse shadow-xl border-2 border-white">
            <Crown size={16} strokeWidth={2} />
          </div>
          
          {/* Pulse Ring */}
          <div className="absolute inset-0 rounded-full bg-amber-400 animate-ping opacity-20"></div>
          
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-gray-900/95 backdrop-blur-md text-white text-sm px-4 py-3 rounded-xl whitespace-nowrap shadow-2xl border border-gray-700/50">
              <div className="flex items-center space-x-2">
                <Crown size={14} className="text-amber-400" />
                <span className="font-medium">BZoot Bag Specialist</span>
              </div>
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900/95"></div>
            </div>
          </div>
        </button>
      </div>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4 md:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/30 transition-opacity duration-300"
            onClick={closeChat}
          ></div>
          
          {/* Chat Container */}
          <div className="relative bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-md h-[80vh] max-h-[700px] border border-white/30 overflow-hidden transform transition-all duration-500 animate-in slide-in-from-right-5 fade-in-0">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-50/95 to-white/95 backdrop-blur-xl text-gray-800 p-6 flex items-center justify-between border-b border-gray-200/50 shadow-sm">
              <div className="flex items-center space-x-4">
                <div className="relative bg-gradient-to-br from-amber-100 to-amber-200 p-3 rounded-2xl border border-amber-300/50 shadow-lg">
                  <Crown size={24} className="text-amber-700" strokeWidth={2} />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white shadow-sm animate-pulse"></div>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-gray-800 tracking-tight">BZoot Specialist</h3>
                  <p className="text-sm text-amber-700 font-medium flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                    Premium Bag Expert
                  </p>
                </div>
              </div>
              <button 
                onClick={closeChat}
                className="hover:bg-gray-100/80 p-3 rounded-xl transition-all duration-200 border border-transparent hover:border-gray-200 hover:shadow-sm group"
              >
                <X size={22} strokeWidth={2} className="text-gray-600 group-hover:text-gray-800" />
              </button>
            </div>

            {/* Messages Container */}
            <div className="flex flex-col h-full">
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50/30 to-white/50 backdrop-blur-sm min-h-0">
                {messages.map((message) => (
                  <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in-0 slide-in-from-bottom-2 duration-300`}>
                    {message.isLanguageSelection ? (
                      <div className="w-full">
                        <div className="bg-gradient-to-r from-white/95 to-amber-50/95 backdrop-blur-xl p-6 rounded-2xl mb-4 border border-amber-200/50 shadow-lg">
                          <p className="text-gray-800 mb-6 font-medium text-lg">{message.content}</p>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <button
                              onClick={() => handleLanguageSelection('english')}
                              className="flex-1 bg-gradient-to-r from-gray-800 via-gray-900 to-black hover:from-gray-900 hover:via-black hover:to-gray-900 text-white px-6 py-4 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-0.5"
                            >
                              🇬🇧 English
                            </button>
                            <button
                              onClick={() => handleLanguageSelection('hinglish')}
                              className="flex-1 bg-gradient-to-r from-white/90 to-amber-50/90 backdrop-blur-md hover:from-amber-50/90 hover:to-amber-100/90 text-gray-800 px-6 py-4 rounded-xl text-sm font-semibold transition-all duration-300 border-2 border-amber-300/50 hover:border-amber-400/70 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-0.5"
                            >
                              🇮🇳 Hinglish
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={`max-w-[85%] p-4 rounded-2xl transition-all duration-300 shadow-md hover:shadow-lg ${
                        message.type === 'user' 
                          ? 'bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white border border-gray-700/50' 
                          : 'bg-gradient-to-r from-white/95 to-amber-50/95 backdrop-blur-xl text-gray-800 border border-amber-200/50'
                      }`}>
                        <div 
                          className="leading-relaxed text-sm"
                          dangerouslySetInnerHTML={{ 
                            __html: formatMessage(message.content) 
                          }} 
                        />
                        <div className={`text-xs mt-3 font-medium ${
                          message.type === 'user' ? 'text-gray-300' : 'text-gray-500'
                        }`}>
                          {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                    <TypingIndicator />
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* FAQ Suggestions */}
              {showSuggestions && language && (
                <div className="px-4 py-3 bg-gradient-to-r from-white/95 to-amber-50/95 backdrop-blur-xl border-t border-amber-200/30">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-700 font-semibold flex items-center">
                      <Sparkles size={16} className="mr-2 text-amber-600" />
                      Quick Questions
                    </p>
                    <ChevronDown size={16} className="text-gray-400" />
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {faqSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="text-left text-sm bg-white/70 backdrop-blur-md hover:bg-amber-50/90 p-3 rounded-xl transition-all duration-300 border border-amber-200/40 hover:border-amber-300/60 hover:shadow-md transform hover:scale-[1.02] hover:-translate-y-0.5 font-medium text-gray-700 group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="group-hover:text-amber-700 transition-colors duration-200">{suggestion}</span>
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <Send size={14} className="text-amber-600" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Info */}
              <div className="px-4 py-3 bg-gradient-to-r from-gray-50/80 to-white/80 backdrop-blur-xl border-t border-gray-200/50">
                <div className="flex items-center justify-center space-x-6 text-sm text-gray-700">
                  <a href="tel:6269955297" className="flex items-center space-x-2 hover:text-amber-600 transition-colors duration-200 cursor-pointer group">
                    <div className="p-2 bg-amber-100/50 rounded-lg group-hover:bg-amber-200/50 transition-colors duration-200">
                      <Phone size={16} className="text-amber-600" strokeWidth={2} />
                    </div>
                    <span className="font-semibold">6269955297</span>
                  </a>
                  <a href="mailto:bzoot@gmail.com" className="flex items-center space-x-2 hover:text-amber-600 transition-colors duration-200 cursor-pointer group">
                    <div className="p-2 bg-amber-100/50 rounded-lg group-hover:bg-amber-200/50 transition-colors duration-200">
                      <Mail size={16} className="text-amber-600" strokeWidth={2} />
                    </div>
                    <span className="font-semibold">bzoot@gmail.com</span>
                  </a>
                </div>
              </div>

              {/* Input Area */}
              {language && (
                <div className="p-4 border-t border-gray-200/50 bg-gradient-to-r from-white/95 to-amber-50/95 backdrop-blur-xl">
                  <div className="flex space-x-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={language === 'english' ? "Ask about our bags - handbags, laptop bags, sling bags..." : "Hamare bags ke baare mein puchiye - handbags, laptop bags, sling bags..."}
                        className="w-full p-4 pr-12 border-2 border-amber-200/50 rounded-xl focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-200/30 transition-all duration-300 bg-white/80 backdrop-blur-sm text-gray-800 font-medium placeholder-gray-500 shadow-sm hover:shadow-md"
                        disabled={isLoading}
                      />
                      {inputValue && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={isLoading || !inputValue.trim()}
                      className="bg-gradient-to-r from-gray-800 via-gray-900 to-black hover:from-gray-900 hover:via-black hover:to-gray-900 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 text-white p-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-0.5 group"
                    >
                      <Send size={20} strokeWidth={2} className="group-hover:translate-x-0.5 transition-transform duration-200" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;