
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return new Response("AFRICA AI fonctionne", {
        headers: cors
      });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Méthode non autorisée" },
        { status: 405, headers: cors }
      );
    }

    try {
      if (!env.GEMINI_API_KEY) {
        throw new Error("Clé API manquante");
      }

      const { message } = await request.json();

      if (!message || typeof message !== "string") {
        return Response.json(
          { error: "Écris un message." },
          { status: 400, headers: cors }
        );
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: message }]
            }],
            systemInstruction: {
              parts: [{
                text: "Tu es AFRICA AI, un assistant intelligent. Tu réponds en français de manière claire, utile et respectueuse. Tu aides pour les études, les projets, les CV, les idées de business et la technologie."
              }]
            }
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: "Erreur du moteur IA. Vérifie la configuration API." },
          { status: 502, headers: cors }
        );
      }

      const answer =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "Je n'ai pas pu répondre.";

      return Response.json(
        { reply: answer },
        { headers: cors }
      );

    } catch (error) {
      return Response.json(
        { error: "Une erreur est survenue sur AFRICA AI." },
        { status: 500, headers: cors }
      );
    }
  }
};
