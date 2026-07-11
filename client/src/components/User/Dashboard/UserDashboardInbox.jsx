/* eslint-disable jsx-a11y/role-supports-aria-props */
import { useEffect, useRef, useState } from "react";
import { format } from "timeago.js";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { TfiGallery } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";
import { AiOutlineArrowLeft, AiOutlineSend } from "react-icons/ai";
import { messagePlaceholderImg, profilePlaceholderImg } from "../../../assets";
import axios from "axios";
import socketIO from "socket.io-client";

const socketId = socketIO(process.env.REACT_APP_SOCKET_ENDPOINT, {
  transports: ["websocket"],
});
const SOCKET_OFF = true;

const UserDashboardInbox = () => {
  const scrollRef = useRef(null);
  const [image, setImage] = useState();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [userData, setUserData] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [activeStatus, setActiveStatus] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const { user, loading } = useSelector((state) => state.user);

  useEffect(() => {
    socketId.on("getMessage", (data) => {
      setArrivalMessage({
        sender: data.senderId,
        text: data.text,
        image: data.image,
        createdAt: data.createdAt || Date.now(),
      });
    });
    return () => {
      socketId.off("getMessage");
    };
  }, []);

  useEffect(() => {
    if (arrivalMessage && currentChat?.members.includes(arrivalMessage.sender)) {
      setMessages((prev) => [...prev, arrivalMessage]);
    }
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    const getConversation = async () => {
      if (!user?._id) return;
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/conversations/user/${user?._id}`,
          { withCredentials: true }
        );
        setConversations(response.data.conversations);
      } catch (error) {
        console.error("Error fetching conversations:", error);
      }
    };
    getConversation();
  }, [user, messages]);

  useEffect(() => {
    if (user?._id) {
      socketId.emit("addUser", user._id);
      socketId.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [user]);

  const onlineCheck = (chat) => {
    const chatMember = chat.members.find((member) => member !== user?._id);
    const online = onlineUsers.find((u) => u.userId === chatMember);
    return !!online;
  };

  useEffect(() => {
    const getMessage = async () => {
      if (!currentChat?._id) return;
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/messages/all/${currentChat._id}`
        );
        setMessages(response.data.messages);
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    };
    getMessage();
  }, [currentChat]);

  const sendMessageHandler = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messagePayload = {
      sender: user._id,
      text: newMessage,
      conversationId: currentChat._id,
    };

    const receiverId = currentChat.members.find((member) => member !== user._id);

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/messages/new-message`,
        messagePayload
      );

      setMessages([...messages, res.data.message]);
      updateLastMessage();

      if (!SOCKET_OFF) {
        socketId.emit("sendMessage", {
          senderId: user._id,
          receiverId,
          text: newMessage,
        });
      } else {
        toast.warning(
          "Real-time messaging is disabled. Refreshing may be required to pull fresh incoming replies.",
          { position: "top-center", autoClose: 3000 }
        );
      }
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const updateLastMessage = async () => {
    socketId.emit("updateLastMessage", {
      lastMessage: newMessage,
      lastMessageId: user._id,
    });

    try {
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/conversations/update-last-message/${currentChat._id}`,
        {
          lastMessage: newMessage,
          lastMessageId: user._id,
        }
      );
    } catch (error) {
      console.error("Error updating last message data:", error);
    }
  };

  const handleImageUpload = async (e) => {
    if (!e.target.files?.[0]) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.readyState === 2) {
        setImage(reader.result);
        imageSendingHandler(reader.result);
      }
    };
    reader.readAsDataURL(e.target.files[0]);
  };

  const imageSendingHandler = async (base64Img) => {
    const receiverId = currentChat.members.find((member) => member !== user._id);

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/messages/new-message`,
        {
          image: base64Img,
          sender: user._id,
          text: newMessage,
          conversationId: currentChat._id,
        }
      );

      const newMsg = res.data.message;
      socketId.emit("sendMessage", {
        senderId: user._id,
        receiverId,
        image: newMsg.image,
        createdAt: newMsg.createdAt,
      });

      setImage(null);
      setMessages([...messages, newMsg]);
      updateLastMessageForImage();
    } catch (error) {
      console.error("Error sending file image attachment:", error);
    }
  };

  const updateLastMessageForImage = async () => {
    try {
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/conversations/update-last-message/${currentChat._id}`,
        {
          lastMessage: "📁 Photo Attachment",
          lastMessageId: user._id,
        }
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white border border-gray-150 rounded-2xl shadow-xl mt-6 h-[82vh] flex overflow-hidden">
      {/* Sidebar List Component */}
      <div
        className={`transition-all duration-300 ${open ? "hidden md:flex" : "flex"
          } flex-col w-full md:w-[35%] border-r border-gray-100 bg-gray-50/50 h-full`}
      >
        <div className="p-4 border-b border-gray-100 bg-white">
          <h2 className="text-xl font-black text-gray-900 tracking-tight">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50 scrollbar-hide">
          {conversations && conversations.length > 0 ? (
            conversations.map((item, index) => (
              <MessageList
                data={item}
                key={item._id || index}
                me={user?._id}
                setOpen={setOpen}
                loading={loading}
                currentChat={currentChat}
                online={onlineCheck(item)}
                setCurrentChat={setCurrentChat}
                setUserData={setUserData}
                setActiveStatus={setActiveStatus}
              />
            ))
          ) : (
            <div className="p-8 text-center text-sm font-medium text-gray-400">
              No conversational threads yet.
            </div>
          )}
        </div>
      </div>

      {/* Primary Communication Area Container */}
      <div
        className={`flex-1 flex flex-col ${open ? "flex" : "hidden md:flex"
          } h-full bg-white relative`}
      >
        {open && currentChat ? (
          <SellerInbox
            setOpen={setOpen}
            messages={messages}
            sellerId={user?._id}
            userData={userData}
            scrollRef={scrollRef}
            newMessage={newMessage}
            activeStatus={activeStatus}
            setNewMessage={setNewMessage}
            handleImageUpload={handleImageUpload}
            sendMessageHandler={sendMessageHandler}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-gray-50/30">
            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 mb-4 shadow-sm">
              <AiOutlineSend size={28} className="translate-x-[2px] -translate-y-[1px]" />
            </div>
            <h3 className="text-base font-bold text-gray-900 tracking-tight">Your Workspace Mailbox</h3>
            <p className="text-xs text-gray-400 max-w-xs mt-1 leading-relaxed">
              Select an active thread on the sidebar to read context histories or initiate live text messaging.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const MessageList = ({
  me,
  data,
  online,
  loading,
  setOpen,
  currentChat,
  setUserData,
  setActiveStatus,
  setCurrentChat,
}) => {
  const [user, setUser] = useState(null);
  const isSelected = currentChat?._id === data?._id;

  useEffect(() => {
    const userId = data.members.find((u) => u !== me);
    const getUser = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/sellers/info/${userId}`
        );
        setUser(res.data.seller);
      } catch (error) {
        console.error(error);
      }
    };
    if (userId) getUser();
  }, [me, data]);

  const handleSelectChat = () => {
    setCurrentChat(data);
    setUserData(user);
    setActiveStatus(online);
    setOpen(true);
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-all duration-200 border-l-4 ${isSelected
          ? "bg-orange-50/80 border-orange-500"
          : "border-transparent hover:bg-gray-50 bg-transparent"
        }`}
      onClick={handleSelectChat}
    >
      <div className="relative flex-shrink-0">
        <img
          src={user?.avatar?.url || profilePlaceholderImg}
          alt=""
          className="w-11 h-11 rounded-full border border-gray-200 object-cover shadow-sm"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = profilePlaceholderImg;
          }}
        />
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ring-1 ring-black/5 ${online ? "bg-green-500" : "bg-gray-300"
            }`}
        />
      </div>

      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center justify-between">
          <h4 className={`text-sm tracking-tight truncate ${isSelected ? "font-bold text-gray-950" : "font-semibold text-gray-800"}`}>
            {user?.name || "Loading Vendor..."}
          </h4>
        </div>
        {data?.lastMessageId && (
          <p className="text-xs text-gray-500 truncate font-medium">
            {!loading && data?.lastMessageId !== user?._id
              ? <span className="text-gray-400 font-normal">You: </span>
              : <span className="text-gray-400 font-normal">{user?.name?.split(" ")[0] || "User"}: </span>}
            {data?.lastMessage}
          </p>
        )}
      </div>
    </div>
  );
};

const SellerInbox = ({
  setOpen,
  messages,
  sellerId,
  userData,
  scrollRef,
  newMessage,
  activeStatus,
  setNewMessage,
  handleImageUpload,
  sendMessageHandler,
}) => {

  // This layout block guarantees immediate scrolling to the base element upon text load inputs
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, scrollRef]);

  return (
    <div className="flex flex-col h-full bg-gray-50/40">

      {/* Active Conversation Header Wrapper */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-100 bg-white shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(false)}
            className="block md:hidden p-1 text-gray-500 hover:text-gray-900 transition-colors"
            aria-label="Back to threads list"
          >
            <AiOutlineArrowLeft size={20} />
          </button>
          <div className="relative">
            <img
              src={userData?.avatar?.url || profilePlaceholderImg}
              alt=""
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-gray-200 object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = profilePlaceholderImg;
              }}
            />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${activeStatus ? "bg-green-500" : "bg-gray-300"}`} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight leading-tight">
              {userData?.name}
            </h3>
            <span className={`text-[11px] font-bold tracking-wide uppercase ${activeStatus ? "text-green-600" : "text-gray-400"}`}>
              {activeStatus ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>

      {/* Core Message Scroll viewport */}
      <div className="flex-1 px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-white/50">
        {messages && messages.length > 0 ? (
          messages.map((item, index) => {
            const isMe = item.sender === sellerId;
            return (
              <div
                key={item._id || index}
                className={`flex w-full animate-in fade-in-50 duration-200 ${isMe ? "justify-end" : "justify-start"}`}
              >
                {!isMe && (
                  <img
                    src={userData?.avatar?.url || profilePlaceholderImg}
                    className="w-8 h-8 rounded-full mr-2.5 mt-0.5 border border-gray-200 object-cover flex-shrink-0"
                    alt=""
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = profilePlaceholderImg;
                    }}
                  />
                )}
                <div className={`flex flex-col space-y-1 max-w-[75%] sm:max-w-[65%] ${isMe ? "items-end" : "items-start"}`}>

                  {/* Media Graphic Container Render Block */}
                  {item.image && (
                    <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white p-1 hover:shadow-md transition-shadow">
                      <img
                        src={item.image?.url || item.image}
                        className="max-w-full h-auto max-h-[260px] object-cover rounded-xl"
                        alt="attachment-preview"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = messagePlaceholderImg;
                        }}
                      />
                    </div>
                  )}

                  {/* Text Messaging Dialog Layout */}
                  {item.text && (
                    <div
                      className={`px-4 py-2.5 text-sm sm:text-base leading-relaxed shadow-sm ${isMe
                          ? "bg-orange-500 text-white rounded-2xl rounded-tr-none font-medium"
                          : "bg-white border border-gray-150 text-gray-800 rounded-2xl rounded-tl-none"
                        }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{item.text}</p>
                    </div>
                  )}

                  {/* Dynamic Timestamp Footer */}
                  <span className="text-[10px] font-medium text-gray-400 px-1">
                    {format(item.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center text-sm font-medium text-gray-400 mt-12">
            No conversational records found. Say hello to get started!
          </div>
        )}

        {/* Scroll Target Anchor Node */}
        <div ref={scrollRef} />
      </div>

      {/* Bottom Message Composition Input Panel */}
      <form
        className="p-4 border-t border-gray-100 bg-white flex items-center gap-3"
        onSubmit={sendMessageHandler}
      >
        <div className="flex items-center justify-center">
          <label
            htmlFor="chat-image-input"
            className="flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 text-gray-400 hover:text-orange-500 hover:border-orange-200 hover:bg-orange-50/50 cursor-pointer transition-all duration-200"
          >
            <TfiGallery size={18} />
          </label>
          <input
            id="chat-image-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>

        <div className="flex-1 relative flex items-center">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message here..."
            className="w-full pl-4 pr-12 py-2.5 border border-gray-200 rounded-xl shadow-inner placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-gray-50/50 focus:bg-white text-sm sm:text-base text-gray-900 transition-all"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="absolute right-1.5 p-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-0 text-white rounded-lg transition-all duration-200 transform shadow-md shadow-orange-500/10 active:scale-95"
          >
            <AiOutlineSend size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserDashboardInbox;