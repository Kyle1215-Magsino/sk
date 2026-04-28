import { useState, useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, addDoc, orderBy, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import { FaPaperPlane, FaUser, FaComments, FaArrowLeft } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

const Messages = () => {
  const { user, userData } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false); // For mobile view toggle
  const messagesEndRef = useRef(null);

  const isAdmin = userData?.role === 'admin' || userData?.role === 'staff';

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch conversations
  useEffect(() => {
    if (!user) return;

    let q;
    if (isAdmin) {
      // Admin sees all conversations - simplified query without compound index
      q = query(collection(db, 'conversations'), orderBy('lastMessageAt', 'desc'));
    } else {
      // Users see only their conversations - use simple where clause
      q = query(
        collection(db, 'conversations'),
        where('userId', '==', user.uid)
      );
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const convos = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = docSnap.data();
          
          // First try to use userName from conversation data if it exists
          let userName = data.userName && data.userName !== 'User' ? data.userName : null;
          
          // If userName is not valid, fetch from user collections
          if (!userName) {
            try {
              // Try youth_profiles first
              let userDoc = await getDoc(doc(db, 'youth_profiles', data.userId));
              
              if (userDoc.exists()) {
                const userData = userDoc.data();
                userName = userData.full_name || userData.email || 'Unknown User';
              } else {
                // Fallback to users collection
                userDoc = await getDoc(doc(db, 'users', data.userId));
                
                if (userDoc.exists()) {
                  const userData = userDoc.data();
                  userName = userData.full_name || userData.email || 'Unknown User';
                }
              }
            } catch (error) {
              console.error('Error fetching user for userId:', data.userId, error);
              userName = 'Unknown User';
            }
          }
          
          return {
            id: docSnap.id,
            ...data,
            userName: userName || 'Unknown User'
          };
        })
      );
      
      // Sort by lastMessageAt for non-admin users
      if (!isAdmin) {
        convos.sort((a, b) => {
          const aTime = a.lastMessageAt?.toMillis() || 0;
          const bTime = b.lastMessageAt?.toMillis() || 0;
          return bTime - aTime;
        });
      }
      
      setConversations(convos);
      setLoading(false);
    });

    return unsubscribe;
  }, [user, isAdmin]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!selectedConversation) return;

    const q = query(
      collection(db, 'conversations', selectedConversation.id, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(msgs);
    });

    return unsubscribe;
  }, [selectedConversation]);

  // Create or get conversation
  const getOrCreateConversation = async () => {
    if (isAdmin) return null;

    // Check if conversation exists
    const existingConvo = conversations.find(c => c.userId === user.uid);
    if (existingConvo) {
      return existingConvo;
    }

    // Create new conversation
    try {
      const convoRef = await addDoc(collection(db, 'conversations'), {
        userId: user.uid,
        userName: userData?.full_name || 'User',
        lastMessage: '',
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp()
      });

      return { id: convoRef.id, userId: user.uid };
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast.error('Error starting conversation');
      return null;
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      let convo = selectedConversation;

      // If user doesn't have a conversation, create one
      if (!isAdmin && !convo) {
        convo = await getOrCreateConversation();
        if (!convo) return;
        setSelectedConversation(convo);
      }

      if (!convo) {
        toast.error('Please select a conversation');
        return;
      }

      // Add message to conversation
      await addDoc(collection(db, 'conversations', convo.id, 'messages'), {
        text: newMessage,
        senderId: user.uid,
        senderName: userData?.full_name || 'User',
        senderRole: userData?.role || 'youth',
        createdAt: serverTimestamp()
      });

      // Update conversation last message
      const convoRef = doc(db, 'conversations', convo.id);
      await updateDoc(convoRef, {
        lastMessage: newMessage,
        lastMessageAt: serverTimestamp()
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Error sending message');
    }
  };

  // Auto-select conversation for non-admin users
  useEffect(() => {
    if (!isAdmin && conversations.length > 0 && !selectedConversation) {
      setSelectedConversation(conversations[0]);
      setShowChat(true); // Show chat immediately for non-admin users
    }
  }, [conversations, isAdmin, selectedConversation]);

  // Handle conversation selection (mobile-friendly)
  const handleSelectConversation = (convo) => {
    setSelectedConversation(convo);
    setShowChat(true); // Show chat view on mobile
  };

  // Handle back to conversations list (mobile)
  const handleBackToList = () => {
    setShowChat(false);
    setSelectedConversation(null);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
            Messages
          </h1>
          <p className="text-gray-600 mt-1">
            {isAdmin ? 'Chat with youth members' : 'Chat with administrators'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-1">
          <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
            <div className="bg-white rounded-2xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-3 h-[600px]">
                {/* Conversations List (Only for admins) */}
                {isAdmin && (
                  <div className={`lg:col-span-1 border-r border-gray-200 overflow-y-auto ${showChat ? 'hidden lg:block' : 'block'}`}>
                    <div className="bg-gradient-to-r from-blue-600 to-red-600 p-4">
                      <h2 className="text-lg font-semibold text-white">Conversations</h2>
                    </div>
                    {loading ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"></div>
                      </div>
                    ) : conversations.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        <FaComments className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p>No conversations yet</p>
                      </div>
                    ) : (
                      <div>
                        {conversations.map((convo) => (
                          <div
                            key={convo.id}
                            onClick={() => handleSelectConversation(convo)}
                            className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                              selectedConversation?.id === convo.id ? 'bg-blue-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-red-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                                {convo.userName?.charAt(0) || 'U'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 truncate">{convo.userName}</p>
                                <p className="text-sm text-gray-500 truncate">{convo.lastMessage || 'No messages yet'}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Messages Area */}
                <div className={`${isAdmin ? 'lg:col-span-2' : 'col-span-1 lg:col-span-3'} flex flex-col ${showChat && isAdmin ? 'block' : isAdmin && !showChat ? 'hidden lg:flex' : 'flex'}`}>
                  {selectedConversation || !isAdmin ? (
                    <>
                      {/* Chat Header with Back Button */}
                      <div className="bg-gradient-to-r from-blue-600 to-red-600 p-4">
                        <div className="flex items-center gap-3">
                          {/* Back button for mobile */}
                          {isAdmin && (
                            <button
                              onClick={handleBackToList}
                              className="lg:hidden text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
                            >
                              <FaArrowLeft className="w-5 h-5" />
                            </button>
                          )}
                          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold flex-shrink-0">
                            {isAdmin ? (
                              selectedConversation?.userName?.charAt(0) || 'U'
                            ) : (
                              <FaUser />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-white truncate">
                              {isAdmin ? selectedConversation?.userName : 'Administrator'}
                            </h3>
                            <p className="text-xs text-blue-100">
                              {isAdmin ? 'Youth Member' : 'SK Banus Admin'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Messages */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
                        {messages.length === 0 ? (
                          <div className="flex items-center justify-center h-full text-gray-500">
                            <div className="text-center">
                              <FaComments className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                              <p>No messages yet</p>
                              <p className="text-sm">Start the conversation!</p>
                            </div>
                          </div>
                        ) : (
                          <>
                            {messages.map((message, index) => {
                              const isOwnMessage = message.senderId === user.uid;
                              const prevMessage = index > 0 ? messages[index - 1] : null;
                              const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
                              
                              // Check if this message is from the same sender as previous
                              const isSameSenderAsPrev = prevMessage && prevMessage.senderId === message.senderId;
                              const isSameSenderAsNext = nextMessage && nextMessage.senderId === message.senderId;
                              
                              // Show sender name only if it's the first message in a group
                              const showSenderName = !isSameSenderAsPrev;
                              // Show timestamp only if it's the last message in a group
                              const showTimestamp = !isSameSenderAsNext;
                              
                              return (
                                <div
                                  key={message.id}
                                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} ${!isSameSenderAsPrev ? 'mt-4' : 'mt-1'}`}
                                >
                                  <div
                                    className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                      isOwnMessage
                                        ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white'
                                        : 'bg-white border border-gray-200 text-gray-900'
                                    }`}
                                  >
                                    {showSenderName && (
                                      <p className="text-xs font-semibold mb-1">
                                        {message.senderName || 'User'}
                                        <span className={`ml-2 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                                          ({message.senderRole})
                                        </span>
                                      </p>
                                    )}
                                    <p className="break-words">{message.text}</p>
                                    {showTimestamp && message.createdAt && (
                                      <p className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                                        {message.createdAt.toDate().toLocaleTimeString([], { 
                                          hour: '2-digit', 
                                          minute: '2-digit' 
                                        })}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                            <div ref={messagesEndRef} />
                          </>
                        )}
                      </div>

                      {/* Message Input */}
                      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <FaPaperPlane />
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <FaComments className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>Select a conversation to start messaging</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Messages;
