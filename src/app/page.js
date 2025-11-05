"use client";

import { useState, useEffect, useRef } from "react";
import ChatBubble from "components/ui/ChatBubble";
import ChatInput from "components/ui/ChatInput";
import TypingIndicator from "components/ui/TypingIndicator";

// 🔹 WPISZ SWÓJ AGENT ENDPOINT Z DIGITAL OCEAN (bez /api/v1/chat/completions)
// Przykład: https://agent-abc123.ondigitalocean.app
// Wartości są pobierane wewnątrz komponentu w runtime

function HotelChatPage() {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  // 🔹 Upewnij się że komponent jest zamontowany po stronie klienta
  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔹 Funkcje pomocnicze - pobieranie zmiennych środowiskowych
  // W Next.js, zmienne NEXT_PUBLIC_* są automatycznie wstrzykiwane i dostępne
  const getAgentEndpoint = () => {
    // Sprawdź bezpośrednio w process.env (Next.js automatycznie wstrzykuje NEXT_PUBLIC_*)
    if (typeof process !== 'undefined' && process.env) {
      const endpoint = process.env.NEXT_PUBLIC_AGENT_ENDPOINT;
      if (endpoint && endpoint !== 'https://twoja-usluga-na-digital-ocean.ondigitalocean.app') {
        return endpoint;
      }
    }
    return 'https://twoja-usluga-na-digital-ocean.ondigitalocean.app';
  };

  const getAgentAccessKey = () => {
    // Sprawdź bezpośrednio w process.env (Next.js automatycznie wstrzykuje NEXT_PUBLIC_*)
    if (typeof process !== 'undefined' && process.env) {
      const key = process.env.NEXT_PUBLIC_AGENT_ACCESS_KEY;
      if (key && key !== 'twoj-access-key-tutaj') {
        return key;
      }
    }
    return '';
  };

  const getApiUrl = () => {
    const endpoint = getAgentEndpoint();
    return `${endpoint}/api/v1/chat/completions`;
  };

  const getModelParam = (envVar, defaultValue, isInt = false) => {
    try {
      const value = getEnvVar(envVar);
      if (!value || value === '') {
        const def = isInt ? parseInt(String(defaultValue), 10) : parseFloat(String(defaultValue));
        return def;
      }
      const parsed = isInt ? parseInt(String(value), 10) : parseFloat(String(value));
      if (isNaN(parsed)) {
        return isInt ? parseInt(String(defaultValue), 10) : parseFloat(String(defaultValue));
      }
      return parsed;
    } catch (e) {
      return isInt ? parseInt(String(defaultValue), 10) : parseFloat(String(defaultValue));
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Pierwsza wiadomość powitalna
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: "Witaj! Jestem asystentem hotelowym. Jak mogę Ci pomóc?",
        },
      ]);
    }
  }, []);

  const handleSendMessage = async (message) => {
    if (isStreaming || !message.trim()) return;

    // Dodaj wiadomość użytkownika
    const userMessage = { role: "user", content: message };
    const placeholderAssistant = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, userMessage, placeholderAssistant]);
    setIsStreaming(true);

    try {
      // Pobierz wartości w runtime
      const agentEndpoint = getAgentEndpoint();
      const agentAccessKey = getAgentAccessKey();
      const apiUrl = getApiUrl();

      // Sprawdź czy endpoint jest skonfigurowany
      if (!agentEndpoint || agentEndpoint.includes('twoja-usluga-na-digital-ocean')) {
        throw new Error('Agent Endpoint nie jest skonfigurowany. Sprawdź plik .env.local');
      }

      if (!agentAccessKey || agentAccessKey === 'twoj-api-key-tutaj') {
        throw new Error('Agent Access Key nie jest skonfigurowany. Sprawdź plik .env.local');
      }

      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${agentAccessKey}`,
      };

      // Przygotuj historię wiadomości w formacie OpenAI
      // Digital Ocean API wymaga pełnej historii w formacie messages array
      const messagesHistory = messages
        .filter(m => m.content && m.content.trim().length > 0) // Pomiń puste wiadomości
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      // Dodaj aktualną wiadomość użytkownika
      messagesHistory.push({
        role: "user",
        content: message,
      });

      // Bezpieczne parsowanie parametrów modelu (w runtime)
      const temperature = getModelParam('NEXT_PUBLIC_MODEL_TEMPERATURE', 1, false);
      const maxTokens = getModelParam('NEXT_PUBLIC_MODEL_MAX_TOKENS', 512, true);
      const topP = getModelParam('NEXT_PUBLIC_MODEL_TOP_P', 0.8999, false);
      const topK = getModelParam('NEXT_PUBLIC_MODEL_TOP_K', 10, true);

      const requestBody = {
        messages: messagesHistory,
        stream: false,
        // Parametry modelu z Playground Digital Ocean (można zmienić przez zmienne środowiskowe)
        temperature: temperature,
        max_tokens: maxTokens,
        top_p: topP,
        top_k: topK,
        // Flagi informacyjne
        include_functions_info: false,
        include_retrieval_info: true,  // Włączone jeśli używasz knowledge base
        include_guardrails_info: false,
      };

      console.log('Wysyłanie żądania do:', apiUrl);
      console.log('Headers:', { ...headers, Authorization: 'Bearer ***' });
      console.log('Body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(requestBody),
      });

      console.log('Status odpowiedzi:', response.status, response.statusText);
      console.log('Content-Type:', response.headers.get('Content-Type'));

      // Pobierz surową odpowiedź jako tekst najpierw
      const responseText = await response.text();
      console.log('Surowa odpowiedź (pierwsze 500 znaków):', responseText.substring(0, 500));

      if (!response.ok) {
        console.error('Błąd odpowiedzi:', responseText);
        
        // Specjalna obsługa błędu 405 (Method Not Allowed)
        if (response.status === 405) {
          const allowedMethods = response.headers.get('Allow') || 'nieznane';
          throw new Error(`HTTP 405: Metoda POST nie jest dozwolona. Dozwolone metody: ${allowedMethods}. Sprawdź czy endpoint wymaga innej metody HTTP lub innej ścieżki.`);
        }
        
        // Spróbuj sparsować jako JSON jeśli to błąd API
        let errorMessage = responseText;
        try {
          const errorJson = JSON.parse(responseText);
          errorMessage = errorJson.detail || errorJson.message || errorJson.error || responseText;
        } catch (e) {
          // Nie jest JSON, użyj tekstu
        }
        
        throw new Error(`Błąd HTTP ${response.status}: ${response.statusText}. ${errorMessage.substring(0, 200)}`);
      }

      // Sprawdź czy odpowiedź jest pustą
      if (!responseText || responseText.trim().length === 0) {
        throw new Error('Serwer zwrócił pustą odpowiedź');
      }

      // Parsuj odpowiedź JSON (Digital Ocean API zwraca format OpenAI-compatible)
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('Otrzymana odpowiedź (JSON):', data);
      } catch (parseError) {
        console.error('Błąd parsowania JSON:', parseError);
        console.error('Surowa odpowiedź:', responseText);
        throw new Error(`Nie można sparsować odpowiedzi jako JSON. Odpowiedź: ${responseText.substring(0, 200)}`);
      }
      
      // Digital Ocean API zwraca odpowiedź w formacie OpenAI:
      // { "choices": [{ "message": { "content": "..." } }] }
      let botResponse = 'Brak odpowiedzi';
      
      if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        botResponse = data.choices[0].message.content || 'Brak odpowiedzi';
      } else if (data.message) {
        botResponse = data.message;
      } else if (data.content) {
        botResponse = data.content;
      } else {
        console.warn('Nieoczekiwany format odpowiedzi:', data);
        botResponse = JSON.stringify(data, null, 2);
      }

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: botResponse,
        };
        return updated;
      });
    } catch (error) {
      console.error("Chat error:", error);
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
        API_URL: getApiUrl(),
        hasAccessKey: !!getAgentAccessKey()
      });

      let errorMessage = "Przepraszam, wystąpił błąd podczas łączenia z serwerem.";
      
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        errorMessage = "Nie można połączyć się z serwerem. Sprawdź:\n" +
          "1. Czy Agent Endpoint jest poprawny w pliku .env.local\n" +
          "2. Czy Agent Access Key jest poprawny\n" +
          "3. Czy serwer na Digital Ocean jest uruchomiony\n" +
          "4. Czy nie ma problemów z CORS (sprawdź konsolę przeglądarki)";
      } else if (error.message.includes('Agent Endpoint nie jest skonfigurowany')) {
        errorMessage = "❌ Agent Endpoint nie jest skonfigurowany!\n\nOtwórz plik .env.local i ustaw:\nNEXT_PUBLIC_AGENT_ENDPOINT=https://agent-xxx.ondigitalocean.app";
      } else if (error.message.includes('Agent Access Key nie jest skonfigurowany')) {
        errorMessage = "❌ Agent Access Key nie jest skonfigurowany!\n\nOtwórz plik .env.local i ustaw:\nNEXT_PUBLIC_AGENT_ACCESS_KEY=twoj-access-key";
      } else if (error.message.includes('HTTP 405') || error.message.includes('Method Not Allowed')) {
        errorMessage = `❌ Błąd 405: Metoda HTTP nie jest dozwolona!\n\n${error.message}\n\nRozwiązanie:\n1. Sprawdź dokumentację API - może wymaga GET zamiast POST?\n2. W pliku .env.local dodaj:\n   NEXT_PUBLIC_API_METHOD=GET\n3. Albo sprawdź czy endpoint URL jest poprawny`;
      } else if (error.message.includes('JSON') || error.message.includes('parse') || error.message.includes('pattern')) {
        errorMessage = `❌ Błąd parsowania odpowiedzi!\n\n${error.message}\n\nSerwer zwrócił odpowiedź, która nie jest poprawnym JSON-em.\nSprawdź konsolę przeglądarki (F12) aby zobaczyć surową odpowiedź.\nMożliwe przyczyny:\n- Serwer zwraca HTML zamiast JSON\n- Endpoint zwraca inny format danych\n- Błąd w strukturze odpowiedzi API`;
      } else if (error.message.includes('HTTP')) {
        errorMessage = `Błąd serwera: ${error.message}`;
      }

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: errorMessage,
          error: true,
        };
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9FB]">
      {/* Chat messages area */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-6 px-4 sm:px-6 lg:px-8 pt-16 pb-8">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <ChatBubble key={index} role={message.role}>
                {message.content && message.content.length > 0 ? (
                  message.content
                ) : message.role === "assistant" && isStreaming ? (
                  <TypingIndicator />
                ) : null}
              </ChatBubble>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input area – sticky na dole */}
      <div className="bg-transparent sticky bottom-0 pb-4">
        <div className="px-4 sm:px-6 lg:px-8">
          <ChatInput onSend={handleSendMessage} disabled={isStreaming} />
        </div>
      </div>
    </div>
  );
}

export default HotelChatPage;

