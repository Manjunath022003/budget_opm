import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import '../styles/ChatBox.css'

export default function ChatBox({ financialData }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: '👋 Hi! I\'m your financial advisor assistant. Ask me anything about your finances! Even if you haven\'t filled in all the details, I can still help with general financial advice.'
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [collapsed, setCollapsed] = useState(true)
  const messagesEndRef = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      type: 'user',
      text: inputValue
    };
    const question = inputValue;
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // Create a placeholder for the bot response
      const botMessageId = messages.length + 2;
      const botMessage = {
        id: botMessageId,
        type: 'bot',
        text: ''
      };
      setMessages(prev => [...prev, botMessage]);

      // Try streaming first
      let fullResponse = '';
      let updateBuffer = '';
      let updateTimer = null;
      const UPDATE_INTERVAL = 50; // Ultra-fast batch updates every 50ms (was 100ms)

      const flushUpdate = () => {
        if (updateBuffer.length > 0) {
          fullResponse += updateBuffer;
          setMessages(prev =>
            prev.map(msg =>
              msg.id === botMessageId
                ? { ...msg, text: fullResponse }
                : msg
            )
          );
          updateBuffer = '';
        }
      };

      try {
        const response = await fetch('http://localhost:5004/api/chat-stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: question,
            financialData: financialData
          })
        });

        if (!response.ok) {
          throw new Error('Streaming not available');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamComplete = false;
        let completeResponse = '';

        while (!streamComplete) {
          const { done, value } = await reader.read();
          
          if (done) {
            // Process any remaining buffer content
            if (buffer.trim()) {
              const line = buffer.trim();
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.content) {
                    completeResponse += data.content;
                    updateBuffer += data.content;
                  }
                } catch (e) {
                  console.error('Final buffer parse error:', e);
                }
              }
            }
            
            // Final flush of any remaining content
            clearTimeout(updateTimer);
            flushUpdate();
            
            // Ensure message is complete and properly displayed
            if (completeResponse.trim().length > 0) {
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === botMessageId
                    ? { ...msg, text: completeResponse }
                    : msg
                )
              );
            }
            
            streamComplete = true;
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');

          // Process complete lines (all but the last one)
          for (let i = 0; i < lines.length - 1; i++) {
            const line = lines[i].trim();
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.done) {
                  streamComplete = true;
                  clearTimeout(updateTimer);
                  flushUpdate();
                  break;
                } else if (data.error) {
                  clearTimeout(updateTimer);
                  const errMessage = {
                    id: botMessageId,
                    type: 'error',
                    text: data.error
                  };
                  setMessages(prev =>
                    prev.map(msg => msg.id === botMessageId ? errMessage : msg)
                  );
                  streamComplete = true;
                  break;
                } else if (data.content) {
                  // Buffer content and schedule update
                  completeResponse += data.content;
                  updateBuffer += data.content;
                  
                  // Schedule update if not already scheduled
                  if (!updateTimer) {
                    updateTimer = setTimeout(() => {
                      flushUpdate();
                      updateTimer = null;
                    }, UPDATE_INTERVAL);
                  }
                }
              } catch (parseError) {
                console.error('Parse error:', parseError);
              }
            }
          }

          buffer = lines[lines.length - 1];
        }

        setLoading(false);
      } catch (streamError) {
        console.error('Streaming error, using standard mode:', streamError.message);
        
        // Fall back to non-streaming if streaming is not available
        try {
          const response = await axios.post('http://localhost:5004/api/chat', {
            question: question,
            financialData: financialData
          });

          const botMsg = {
            id: botMessageId,
            type: 'bot',
            text: response.data.answer
          };
          setMessages(prev =>
            prev.map(msg => msg.id === botMessageId ? botMsg : msg)
          );
        } catch (error) {
          const errMessage = {
            id: botMessageId,
            type: 'error',
            text: error.response?.data?.error || 'Sorry, I could not process your question. Please try again.'
          };
          setMessages(prev =>
            prev.map(msg => msg.id === botMessageId ? errMessage : msg)
          );
        }
        setLoading(false);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setLoading(false);
      const errMessage = {
        id: messages.length + 2,
        type: 'error',
        text: 'Failed to send message. Please try again.'
      };
      setMessages(prev => [...prev, errMessage]);
    }
  }

  const clearChat = () => {
    setMessages([
      {
        id: 1,
        type: 'bot',
        text: '👋 Hi! I\'m your financial advisor assistant. Ask me anything about your finances! Even if you haven\'t filled in all the details, I can still help with general financial advice.'
      }
    ])
  }

  const exampleQuestions = [
    'What\'s my biggest expense?',
    'Can I afford to save ₹10,000 this month?',
    'What\'s my remaining balance?',
    'Which category should I reduce spending on?'
  ]

  // Modify example questions based on available data
  const getRelevantQuestions = () => {
    const questions = [];
    
    // Check what data is available
    const hasIncome = financialData?.monthlyIncome && financialData.monthlyIncome > 0;
    const hasExpenses = financialData?.expenses && financialData.expenses.length > 0;
    const hasSavingsGoal = financialData?.savingsGoal && financialData.savingsGoal > 0;
    
    // If they have all data, show contextual questions about their finances
    if (hasIncome && hasExpenses) {
      questions.push('How can I save more money?');
      questions.push('What expenses should I reduce?');
      if (hasSavingsGoal) {
        questions.push('Can I achieve my savings goal?');
      } else {
        questions.push('What\'s my current savings potential?');
      }
      questions.push('How is my spending distributed?');
      return questions.slice(0, 4);
    }
    
    // If they have only expenses
    if (hasExpenses && !hasIncome) {
      questions.push('What\'s my total monthly spending?');
      questions.push('Which expense category is largest?');
      questions.push('How should I categorize my expenses?');
      questions.push('What\'s a healthy spending pattern?');
      return questions.slice(0, 4);
    }
    
    // If they have only income
    if (hasIncome && !hasExpenses) {
      questions.push('How should I allocate my income?');
      questions.push('What\'s the 50/30/20 rule?');
      questions.push('How much should I aim to save?');
      questions.push('What budget categories should I track?');
      return questions.slice(0, 4);
    }
    
    // If they have nothing yet, show general financial planning questions
    questions.push('How do I create a budget?');
    questions.push('What\'s the best budgeting approach?');
    questions.push('How much should I save monthly?');
    questions.push('What expense categories should I track?');
    return questions.slice(0, 4);
  }

  return (
    <div className={`chat-container ${!collapsed ? 'expanded' : ''}`}>
      {/* Toggle Button */}
      <button
        className="chat-toggle-btn"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? 'Open Chat' : 'Close Chat'}
      >
        {collapsed ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        )}
      </button>

      {/* Chat Box */}
      <div className="chat-box">
        {collapsed && (
          <div className="chat-minimized">
            <p>Need help? Click to ask!</p>
          </div>
        )}

        {!collapsed && (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <h3>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                Financial Advisor
              </h3>
              <button
                className="clear-btn"
                onClick={clearChat}
                title="Clear chat"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>

            {/* Financial Data Summary */}
            {financialData && (
              <div className="chat-data-summary">
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '8px' }}>
                  <svg style={{ width: '16px', height: '16px', display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="2" x2="12" y2="22"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                  </svg>
                  <strong>Analyzing your data:</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#777', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {financialData.monthlyIncome && (
                    <span>
                      <svg style={{ width: '14px', height: '14px', display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="1"></circle>
                        <path d="M12 1v6m0 6v6"></path>
                        <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                        <path d="M1 12h6m6 0h6"></path>
                        <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
                      </svg>
                      Income: ₹{financialData.monthlyIncome.toLocaleString()}
                    </span>
                  )}
                  {financialData.expenses && financialData.expenses.length > 0 && (
                    <span>
                      <svg style={{ width: '14px', height: '14px', display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                      {financialData.expenses.length} expense(s): ₹{financialData.expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0).toLocaleString()}
                    </span>
                  )}
                  {financialData.savingsGoal && (
                    <span>
                      <svg style={{ width: '14px', height: '14px', display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                      </svg>
                      Goal: ₹{financialData.savingsGoal.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Messages Display */}
            <div className="chat-messages">
              {messages.map((msg) => (
                <div key={msg.id} className={`message ${msg.type}`}>
                  <div className="message-content">
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message bot">
                  <div className="message-content">
                    <span className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Example Questions */}
            {messages.length === 1 && (
              <div className="example-questions">
                <p>Try asking:</p>
                <div className="questions-grid">
                  {getRelevantQuestions().map((q, idx) => (
                    <button
                      key={idx}
                      className="example-btn"
                      onClick={() => {
                        setInputValue(q)
                      }}
                      disabled={loading}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="chat-input-form">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me about your finances..."
                disabled={loading}
                className="chat-input"
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className="send-btn"
              >
                {loading ? '⏳' : '➤'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
