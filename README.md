# Hotel Chatbot

Prosta aplikacja chatbot dla hotelu połączona z usługą na Digital Ocean. Wykorzystuje komponenty UI z projektu Coach.

## Instalacja

1. Zainstaluj zależności:
```bash
npm install
```

2. Skonfiguruj Agent Endpoint i Access Key:
   - Otwórz plik `.env.local`
   - Wpisz swój Agent Endpoint i Access Key z Digital Ocean:
   ```
   NEXT_PUBLIC_AGENT_ENDPOINT=https://agent-abc123.ondigitalocean.app
   NEXT_PUBLIC_AGENT_ACCESS_KEY=twoj-access-key-tutaj
   
   # Opcjonalnie: Parametry modelu (domyślnie ustawione jak w Playground)
   # NEXT_PUBLIC_MODEL_TEMPERATURE=1
   # NEXT_PUBLIC_MODEL_MAX_TOKENS=512
   # NEXT_PUBLIC_MODEL_TOP_P=0.8999
   # NEXT_PUBLIC_MODEL_TOP_K=10
   ```
   - **Agent Endpoint**: Znajdziesz go w DigitalOcean Control Panel → Agent Platform → Workspace → Agent → Overview → ENDPOINT
   - **Agent Access Key**: Twój klucz dostępu do agenta
   - Nie dodawaj `/api/v1/chat/completions` do endpointu - kod automatycznie doda to do URL
   - Parametry modelu są ustawione domyślnie zgodnie z Playground (temperature: 1, max_tokens: 512, top_p: 0.8999, top_k: 10)
   - Alternatywnie możesz zmienić wartości bezpośrednio w pliku `src/app/page.js`

## Uruchomienie

```bash
npm run dev
```

Aplikacja będzie dostępna pod `http://localhost:3000`

## Budowanie dla produkcji

```bash
npm run build
npm start
```

## Struktura projektu

```
Hotel/
├── src/
│   ├── app/
│   │   ├── layout.js       # Główny layout aplikacji
│   │   ├── page.js         # Strona główna z chatem
│   │   └── globals.css     # Globalne style
│   └── components/
│       └── ui/
│           ├── ChatBubble.jsx      # Komponent bąbelka chatu
│           ├── ChatInput.jsx       # Pole input do wiadomości
│           ├── TypingIndicator.jsx # Wskaźnik pisania
│           └── QuickChip.jsx       # Chipy szybkich odpowiedzi
├── package.json
├── next.config.js
├── tailwind.config.js
└── .env.local
```

## Konfiguracja API

### Konfiguracja Digital Ocean Agent API

Aplikacja jest skonfigurowana do pracy z Digital Ocean Agent Platform API zgodnie z dokumentacją:
- Endpoint: `{AGENT_ENDPOINT}/api/v1/chat/completions`
- Metoda: `POST`
- Autoryzacja: `Authorization: Bearer {AGENT_ACCESS_KEY}`
- Format żądania: OpenAI-compatible (`messages` array)
- Format odpowiedzi: OpenAI-compatible (`choices[0].message.content`)

### Parametry modelu

Aplikacja używa tych samych parametrów co Playground Digital Ocean:
- **temperature**: 1 (kreatywność odpowiedzi)
- **max_tokens**: 512 (maksymalna długość odpowiedzi)
- **top_p**: 0.8999 (nucleus sampling)
- **top_k**: 10 (ograniczenie wyboru tokenów)
- **include_retrieval_info**: true (włączone jeśli używasz knowledge base)

Możesz zmienić te parametry przez zmienne środowiskowe w `.env.local`:
```env
NEXT_PUBLIC_MODEL_TEMPERATURE=1
NEXT_PUBLIC_MODEL_MAX_TOKENS=512
NEXT_PUBLIC_MODEL_TOP_P=0.8999
NEXT_PUBLIC_MODEL_TOP_K=10
```

### Format odpowiedzi

API Digital Ocean zwraca odpowiedź w formacie OpenAI:
```json
{
  "choices": [
    {
      "message": {
        "content": "odpowiedź agenta"
      }
    }
  ]
}
```

Kod automatycznie wyciąga zawartość z `choices[0].message.content`.

## Rozwiązywanie problemów

### Konfiguracja Agent Endpoint i Access Key

**Gdzie znaleźć Agent Endpoint:**
1. Wejdź do DigitalOcean Control Panel
2. Kliknij **Agent Platform** w menu po lewej
3. Przejdź do zakładki **Agent Workspaces**
4. Wybierz workspace zawierający agenta
5. Kliknij agenta w zakładce **Agents**
6. Na stronie **Overview** znajdziesz sekcję **ENDPOINT** - to jest Twój Agent Endpoint

**Przykład:**
- Agent Endpoint: `https://agent-abc123.ondigitalocean.app`
- Access Key: `doa_live_xxxxxxxxxxxxx`

### Błąd "Failed to fetch"

Jeśli widzisz błąd "Failed to fetch", sprawdź:

1. **Czy Agent Endpoint jest poprawny**:
   - Otwórz konsolę przeglądarki (F12) i sprawdź logi
   - Sprawdź czy `NEXT_PUBLIC_AGENT_ENDPOINT` w `.env.local` jest poprawny
   - Upewnij się, że URL zaczyna się od `https://` i NIE zawiera `/api/v1/chat/completions`
   - Sprawdź czy `NEXT_PUBLIC_AGENT_ACCESS_KEY` jest poprawny

2. **Czy serwer na Digital Ocean jest uruchomiony**:
   - Sprawdź czy endpoint odpowiada w przeglądarce lub Postman
   - Test: otwórz URL w przeglądarce (może zwrócić błąd, ale potwierdzi że serwer działa)

3. **Problem z CORS**:
   - Najczęstszy problem! Sprawdź konsolę przeglądarki (F12) - zobaczysz błąd CORS
   - Na serwerze Digital Ocean dodaj obsługę CORS:
   ```python
   # Przykład dla Python/Flask:
   from flask_cors import CORS
   CORS(app, origins="*")  # lub konkretna domena
   ```

   ```javascript
   // Przykład dla Node.js/Express:
   app.use(cors({
     origin: '*', // lub konkretna domena
     methods: ['GET', 'POST', 'OPTIONS'],
     allowedHeaders: ['Content-Type', 'Authorization']
   }));
   ```

4. **Sprawdź API Key**:
   - Jeśli API wymaga key, upewnij się że jest poprawny w `.env.local`
   - Sprawdź w konsoli przeglądarki czy header jest wysyłany (logi pokazują "Bearer ***")

5. **Uruchom ponownie serwer deweloperski**:
   - Po zmianie `.env.local` musisz zrestartować `npm run dev`

### Debugowanie

Kod automatycznie loguje informacje do konsoli przeglądarki:
- URL do którego wysyłane jest żądanie
- Status odpowiedzi
- Szczegóły błędów
- Otrzymane dane

Otwórz konsolę przeglądarki (F12 → Console) aby zobaczyć szczegóły.

