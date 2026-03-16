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
        {collapsed ? '💬' : '✕'}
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
              <h3>💬 Financial Advisor</h3>
              <button
                className="clear-btn"
                onClick={clearChat}
                title="Clear chat"
              >
                🗑️
              </button>
            </div>

            {/* Financial Data Summary */}
            {financialData && (
              <div className="chat-data-summary">
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '8px' }}>
                  📊 <strong>Analyzing your data:</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#777', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {financialData.monthlyIncome && (
                    <span>💰 Income: ₹{financialData.monthlyIncome.toLocaleString()}</span>
                  )}
                  {financialData.expenses && financialData.expenses.length > 0 && (
                    <span>📝 {financialData.expenses.length} expense(s): ₹{financialData.expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0).toLocaleString()}</span>
                  )}
                  {financialData.savingsGoal && (
                    <span>🎯 Goal: ₹{financialData.savingsGoal.toLocaleString()}</span>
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
