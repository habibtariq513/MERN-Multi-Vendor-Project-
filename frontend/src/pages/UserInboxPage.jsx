import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { AiOutlineCamera } from "react-icons/ai";
import Header from "../components/Layout/Header.jsx";
import styles from "../styles/styles.js";
import { server } from "../server.js";
import getImageUrl from "../utils/getImageUrl.js";

const UserInboxPage = () => {
  const { user } = useSelector((state) => state.user);
  const [searchParams] = useSearchParams();
  const conversationIdFromUrl = searchParams.get("conversation");
  const [conversationId, setConversationId] = useState(conversationIdFromUrl);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [images, setImages] = useState(null);

  useEffect(() => {
    if (!conversationId) return;
    axios
      .get(`${server}/messages/get-messages/${conversationId}`, {
        withCredentials: true,
      })
      .then(({ data }) => setMessages(data.messages || []))
      .catch(() => setMessages([]));
  }, [conversationId]);

  const sendImageHandler = async (file) => {
    if (!conversationId || !file) return;
    const formData = new FormData();
    formData.append("images", file);
    formData.append("sender", user?._id || "");
    formData.append("text", "");
    formData.append("conversationId", conversationId);
    try {
      const { data } = await axios.post(
        `${server}/messages/create-new-message`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setMessages((current) => [...current, data.message]);
      setImages(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImages(file);
    sendImageHandler(file);
  };

  const sendText = async (event) => {
    event.preventDefault();
    if (!conversationId || !text.trim()) return;
    const formData = new FormData();
    formData.append("text", text);
    formData.append("sender", user?._id || "");
    formData.append("conversationId", conversationId);
    try {
      const { data } = await axios.post(
        `${server}/messages/create-new-message`,
        formData,
        { withCredentials: true }
      );
      setMessages((current) => [...current, data.message]);
      setText("");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <Header />
      <div className={`${styles.section} min-h-[70vh] py-10`}>
        <h1 className="mb-5 text-[25px] font-[600]">Inbox</h1>
        {!conversationId ? (
          <p>Select or start a conversation to begin messaging.</p>
        ) : (
          <div className="rounded bg-white shadow">
            <div className="h-[50vh] overflow-y-auto p-5">
              {messages.map((item) => (
                <div
                  key={item._id}
                  className={`mb-3 max-w-[70%] rounded p-3 ${
                    String(item.sender) === String(user?._id)
                      ? "ml-auto bg-[#3321c8] text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {item.text && <p>{item.text}</p>}
                  {item.images && (
                    <img
                      src={getImageUrl(item.images)}
                      alt="Chat upload"
                      className="mt-2 max-h-[300px] max-w-full rounded object-contain"
                    />
                  )}
                </div>
              ))}
            </div>
            <form
              onSubmit={sendText}
              className="flex items-center gap-3 border-t p-3"
            >
              <label
                htmlFor="image"
                className="cursor-pointer"
                aria-label="Upload image"
              >
                <AiOutlineCamera size={26} />
              </label>
              <input
                type="file"
                name="image"
                id="image"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
              />
              <input
                type="text"
                className={`${styles.input} flex-1`}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Type a message..."
              />
              <button
                type="submit"
                className="rounded bg-[#3321c8] px-4 py-2 text-white"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserInboxPage;
