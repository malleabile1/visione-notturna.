import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDarkScene = async (base64Image: string): Promise<string> => {
  try {
    // Clean the base64 string if it contains the header
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analizza questa immagine in condizioni di scarsa illuminazione. Identifica oggetti, pericoli o dettagli che potrebbero essere difficili da vedere al buio. Sii breve, tattico e diretto (stile militare/sicurezza)."
          }
        ]
      }
    });

    return response.text || "Nessun dettaglio rilevato.";
  } catch (error) {
    console.error("Errore analisi Gemini:", error);
    return "Errore durante l'analisi della scena. Riprova.";
  }
};