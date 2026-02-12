# N8N Workflows Documentation
**Date**: 2026-01-07
**Project**: Restaurant de Luxe - AI Automation

---

## 1. Workflow: Ingestion Wrapper (Final HTTP)
**Status**: Production 🟢
**ID**: `sHCb1PRreXCn2IMm` (in n8n)
**File Source**: Nextcloud `/AI_Docs/Restaurant_Knowledge_Base.md`
**Vector Config**: `text-embedding-3-small` (1536 dimensions)

### Purpose
Periodically checks the Knowledge Base, extracts text, chunks it, generates embeddings via OpenAI, and stores result in Qdrant (Vector Database).

### Node Pipeline Configuration

#### 1. Triggers & Source
- **Schedule Trigger**: Runs every hour to check for updates.
- **Nextcloud Nodes**:
  - `List Files`: Scans `/AI_Docs`.
  - `Download File`: Downloads the markdown file.

#### 2. Processing Nodes
- **Extract Text** (`n8n-nodes-base.extractFromFile`)
  - **Operation**: Extract From Text File.
  - **Input Binary Field**: `data`.
  - **Destination Output Field**: `text` (Critical for downstream nodes).

- **Code Splitter** (`n8n-nodes-base.code`)
  - **Purpose**: Split text into 800-char chunks and assign UUIDs.
  - **Constraint**: Qdrant requires IDs to be UUID format (not random text).
  - **Code**:
    ```javascript
    // UUID v4 Generator
    function uuidv4() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }

    const newItems = [];
    for (const item of $input.all()) {
      const text = item.json.text || "";
      if (!text) continue;
      
      const chunkSize = 800;
      for (let i = 0; i < text.length; i += chunkSize) {
        newItems.push({
          json: {
            text: text.slice(i, i + chunkSize),
            source: item.json.fileName || "unknown",
            id: uuidv4() // Generates valid UUID
          }
        });
      }
    }
    return newItems;
    ```

#### 3. Integration Nodes (HTTP Protocol)
We use direct HTTP Requests to bypass n8n node limitations.

- **HTTP Create Embeddings (OpenAI)**
  - **Method**: POST
  - **URL**: `https://api.openai.com/v1/embeddings`
  - **Authentication**: `OpenAiApi` Credential.
  - **Body Format**: JSON (Expression Mode)
  - **Expression**:
    ```javascript
    {{
      {
        "input": $json.text,
        "model": "text-embedding-3-small"
      }
    }}
    ```

- **HTTP Push to Qdrant**
  - **Method**: PUT
  - **URL**: `url://your_qdrant_domain_name/collections/restaurant_docs/points?wait=true`
  - **Authentication**: None (Custom Header).
  - **Headers**: `api-key: YOUR_QDRANT_API_KEY`
  - **Body Format**: JSON (Expression Mode)
  - **Expression**:
    ```javascript
    {{
      {
        "points": [
          {
            "id": $('Code Splitter').item.json.id, // References Parent Node Item
            "vector": $json.data[0].embedding,     // Input from OpenAI
            "payload": {
              "text": $('Code Splitter').item.json.text,
              "source": $('Code Splitter').item.json.source
            }
          }
        ]
      }
    }}
    ```

---

## 2. Infrastructure Reference

### Qdrant Vector Database
- **URL**: `url://your_qdrant_domain_name` (or `http://localhost:6333`)
- **Collection**: `restaurant_docs`
- **Vector Size**: 1536 (Cosine Distance)
- **API Key**: `YOUR_QDRANT_API_KEY`

### Nextcloud
- **Host**: `url://your_nextcloud_domain_name`
- **Docs Path**: `/AI_Docs`

---

## 2. Workflow: Employee Chat (Final HTTP)
**Status**: Production 🟢
**ID**: `K8FY9NXehdzK8jj5`
**Trigger**: Webhook (POST) `/chat_http`

### Purpose
Retrieves relevant knowledge from Qdrant based on user question and answers using OpenAI GPT-4o. Uses "Manual RAG" (HTTP-only) for stability.

### Node Pipeline Configuration

#### 1. Webhook
- **Method**: POST
- **Path**: `chat_http`
- **Expected Payload**: `{ "message": "My question" }`

#### 2. HTTP OpenAI Embeddings
- **Method**: POST `https://api.openai.com/v1/embeddings`
- **Body JSON (Expression Mode)**:
```javascript
{{
  {
    "input": $json.body.message,
    "model": "text-embedding-3-small"
  }
}}
```

#### 3. HTTP Qdrant Search
- **Method**: POST `url://your_qdrant_domain_name/collections/restaurant_docs/points/search`
- **Header**: `api-key: YOUR_QDRANT_API_KEY`
- **Body JSON (Expression Mode)**:
```javascript
{{
  {
    "vector": $json.data[0].embedding,
    "limit": 3,
    "with_payload": true
  }
}}
```

#### 4. Context Formatter (Code)
- **Code**:
```javascript
const points = $input.all()[0].json.result || [];
const context = points.map(p => p.payload.text).join("\n\n---\n\n");
return [{json: { context }}];
```

#### 5. HTTP OpenAI Chat
- **Method**: POST `https://api.openai.com/v1/chat/completions`
- **Body JSON (Expression Mode)**:
```javascript
{{
  {
    "model": "gpt-4o",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful Restaurant Assistant. Answer the user question based ONLY on the following context. If you don't know, say so.\n\nContext:\n" + $('Context Formatter').item.json.context
      },
      {
        "role": "user",
        "content": $('Webhook').item.json.body.message
      }
    ]
  }
}}
```

