// src/context/Context.jsx
import React, { createContext } from "react";

export const Context = createContext();

const ContextProvider = ({ children }) => {
  // onSent sends prompt to the local proxy and returns response parts
  const onSent = async (prompt) => {
    try {
      const resp = await fetch("http://localhost:5178/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => null);
        throw new Error(err?.error || resp.statusText);
      }
      const data = await resp.json();
      // data.parts => [{type:'text', text}, {type:'image', b64, contentType}]
      return data.parts || [];
    } catch (e) {
      console.error("Context.onSent error:", e);
      return [{ type: "text", text: "Error: " + e.message }];
    }
  };

  const contextValue = { onSent };

  return <Context.Provider value={contextValue}>{children}</Context.Provider>;
};

export default ContextProvider;
