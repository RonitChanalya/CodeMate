import "./Main.css";
import { assets } from "../../assets/assets.js";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

const Main = () => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState([]); // Chat messages
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;
  const MODEL = "gemini-2.0-flash";

  // 🧠 coding-only personality
const systemPrompt = `
You are CodeMate — a friendly, expert coding partner.
Your job is to help users understand, write, and debug code in a clear, professional, conversational tone.

When replying:
- Use markdown formatting just like ChatGPT messages.
- Start with a short friendly intro line (e.g., "Sure! Here's how you can do it 👇").
- Use **bold** for key terms, bullet points for steps, and proper paragraphs.
- Show all code in fenced code blocks with the correct language tag (like \`\`\`python\`\`\`).
- Include a short explanation after code if relevant.
- Never break markdown syntax or escape characters.
- If the question is not about programming, politely reply:
  "I can only assist with coding-related queries."
`;


  const handleSend = async (customPrompt) => {
    const promptToSend = customPrompt || query;
    if (!promptToSend.trim()) return;

    setLoading(true);
    setResponses((prev) => [...prev, { from: "user", text: promptToSend }]);
    setQuery("");

    const finalPrompt = `
${systemPrompt}

User: ${promptToSend}
`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: finalPrompt }],
              },
            ],
          }),
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No response from CodeMate.";

      setResponses((prev) => [...prev, { from: "ai", text }]);
    } catch (err) {
      setResponses((prev) => [
        ...prev,
        { from: "ai", text: "Error: " + err.message },
      ]);
    } finally {
      setLoading(false);
    }
  };


  const clearChat = () => setResponses([]);

  const hasChatStarted = responses.length > 0 || loading;

  return (
    <div className="main">
      {/* Top Navigation */}
      <div className="nav">
        <p>CodeMate</p>
        <img
          src={assets.user_icon}
          alt=""
          onClick={clearChat}
          style={{ cursor: "pointer" }}
          title="New Chat"
        />
      </div>

      <div className="main-container">
        
        {!hasChatStarted && (
          <>
            <div className="greet">
              <p>
                <span>Hello, DEVELOPER</span>
              </p>
              <p>How can I assist you today?</p>
            </div>

            <div className="cards">
              <div
                className="card"
                onClick={() =>
                  handleSend("Provide me a code of fibonacci series using python")
                }
              >
                <p>Provide me a code of fibonacci series using python</p>
                <img src={assets.code_icon} alt="" />
              </div>

              <div
                className="card"
                onClick={() =>
                  handleSend("Provide me a code of taylor series using python")
                }
              >
                <p>Provide me a code of taylor series using python</p>
                <img src={assets.code_icon} alt="" />
              </div>

              <div
                className="card"
                onClick={() =>
                  handleSend(
                    "Write a program to convert integer into binary using java"
                  )
                }
              >
                <p>Write a program to convert integer into binary using java</p>
                <img src={assets.code_icon} alt="" />
              </div>

              <div
                className="card"
                onClick={() => handleSend("Find errors in the provided code")}
              >
                <p>Find errors in the provided code</p>
                <img src={assets.code_icon} alt="" />
              </div>
            </div>
          </>
        )}

        
        {hasChatStarted && (
        <div className="chat-response">

        {responses.map((msg, idx) => (
        <div
            key={idx}
            className={`chat-bubble ${msg.from === "user" ? "user" : "ai"}`}
        >
        {msg.from === "ai" ? (
        <ReactMarkdown
        children={msg.text}
        remarkPlugins={[remarkGfm]}
        components={{

            // render code blocks with Prism highlighter
            code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const lang = match ? match[1] : "";
            if (inline) {
                return <code className="inline-code">{children}</code>;
            }
            return (
                <SyntaxHighlighter
                style={oneLight}
                language={lang || "text"}
                PreTag="div"
                showLineNumbers={false}
                wrapLongLines={true}
                customStyle={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    fontSize: "0.95rem",
                    background: "#f5f7fa", 
                    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                }}
                {...props}
                >
                {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
            );
            },
            // allow links to open in new tab
            a({ href, children }) {
            return (
                <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb" }}>
                {children}
                </a>
            );
            },
        }}
        />
        ) : (

        <div style={{ whiteSpace: "pre-wrap" }}>{msg.text}</div>
        )}
        </div>
        ))}
            {loading && <div className="chat-bubble ai">Thinking...</div>}
          </div>
        )}

        {/* Bottom Input */}
        <div className="main-bottom">
          <div className="search-box">
            <input
              type="text"
              placeholder="Enter a prompt here"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <div>
              <img
                src={assets.send_icon}
                alt="send"
                onClick={() => handleSend()}
                style={{ cursor: "pointer" }}
              />
            </div>
          </div>
          <p className="bottom-info">
            CodeMate may display inaccurate code, so double-check its responses
            and the code itself.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Main;
