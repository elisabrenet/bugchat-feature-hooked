import React from 'react';
import './App.css';
import ChatZone from './ChatZone';
import ContactWindow from './ContactWindow';
import InputZone from './InputZone';

//deleted CleanHistory and used slice to avoid mutation for safe and predictable updates
const MAX_MESSAGES = 12;

function trimHistory(history) {
  return history.length > MAX_MESSAGES
    ? history.slice(history.length - MAX_MESSAGES)
    : history;
}

//usState now stores value (whats typed), what chatbot is active, bots with unique history
const CommunicationZone = () => {
  const [state, setState] = React.useState({
    value: '',
    activeContactId: 'duck-1',
    contacts: [
      { id: 'duck-1', name: 'Dr. Rubberduck', history: ['How can I help?'] },
      { id: 'duck-2', name: 'Captain Quack', history: ['Describe the bug.'] },
      { id: 'duck-3', name: 'Senior Duck', history: ['What changed recently?'] },
    ],
  });

  //look up id for active "contact", otherwise go to first bot
  const activeContact =
    state.contacts.find(c => c.id === state.activeContactId) || state.contacts[0];

 //updates state.value whenever user types
 function handleChange(e) {
  // works whether InputZone passes an event or a raw string value
  const nextValue =
    typeof e === 'string'
      ? e
      : (e && e.target && typeof e.target.value === 'string')
        ? e.target.value
        : '';

  setState(prev => ({
    ...prev,
    value: nextValue,
  }));
}

//Takes ID and message, if right contact returns new contact object with updated history
  function addMessageToContact(contactId, text) {
    setState(prev => ({
      ...prev,
      contacts: prev.contacts.map(c =>
        c.id === contactId
          ? { ...c, history: trimHistory([...c.history, text]) }
          : c
      ),
    }));
  }

  //implement send-button
  function sendMessage(text) {
  const userMessage = text.trim();
  if (!userMessage) return;

  const contactId = state.activeContactId;

  setState(prev => ({
    ...prev,
    value: '',
    contacts: prev.contacts.map(c =>
      c.id === contactId
        ? { ...c, history: trimHistory([...c.history, userMessage]) }
        : c
    ),
  }));

  setTimeout(() => {
    const botReply = dialogueEngine(userMessage);
    addMessageToContact(contactId, botReply);
  }, 3000);
}

//Event-key for the Enter button
  function handleSubmit(event) {
    if (!event || event.key !== 'Enter') return;

    const userMessage = event.target.value.trim();
    if (!userMessage) return;

    const contactId = state.activeContactId; //captures active bot

    //to add user message in the active chat
    setState(prev => ({
      ...prev,
      value: '',
      contacts: prev.contacts.map(c =>
        c.id === contactId
          ? { ...c, history: trimHistory([...c.history, userMessage]) }
          : c
      ),
    }));

    // contactID and botReply linked so message goes to right bot even when switched
    setTimeout(() => {
      const botReply = dialogueEngine(userMessage);
      addMessageToContact(contactId, botReply);
    }, 3000);
  }

  function dialogueEngine(userMessage) {
    const answersBasic = [
      'can you elaborate?',
      'and why do you believe that is so?',
      'can you be more specific?',
      'what would be your guess?',
      'I need more details for this one',
    ];
    const answersAdvanced = [
      'have you check the logs?',
      'have you tried restarting?',
      'what does the documentation say?',
      'Maybe its a typo',
    ];
    const answersAdjust = [
      'you need to be a bit more specific',
      'come on I am trying to help',
      'whatever',
      'that does not sound like a bug',
    ];

    if (userMessage.length <= 7) {
      return answersAdjust[Math.floor(Math.random() * answersAdjust.length)];
    }
    if (userMessage.length > 6) {
      return answersBasic[Math.floor(Math.random() * answersBasic.length)];
    }
    return answersAdvanced[Math.floor(Math.random() * answersAdvanced.length)];
  }

  // temporary sidebar (simple divs).
  return (
    <div className="chatHost innerShadow" style={{ display: 'flex' }}>
      <div style={{ width: 220, padding: 10 }}>
        {state.contacts.map(c => (
          <div
            key={c.id}
            onClick={() =>
              setState(prev => ({ ...prev, activeContactId: c.id }))
            }
            style={{
              padding: '10px 12px',
              marginBottom: 8,
              cursor: 'pointer',
              borderRadius: 8,
              background:
                c.id === state.activeContactId ? '#e6f7f5' : 'transparent',
              border: '1px solid #ddd',
            }}
          >
            {c.name}
          </div>
        ))}
      </div>

      <div style={{ flex: 1 }}>
    
        <ContactWindow />
        <ChatZone chatItem={activeContact.history} />
        <InputZone
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          value={state.value}
        />
      </div>
    </div>
  );
};

export default CommunicationZone;
