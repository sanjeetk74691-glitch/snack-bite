
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { GameGenre, Intensity, Flavor, SnackRecipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateSnackRecipe = async (
  genre: GameGenre,
  intensity: Intensity,
  flavor: Flavor
): Promise<SnackRecipe> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a creative, original snack recipe perfectly themed for a ${genre} gamer. 
    The gamer profile is ${intensity} and they want something ${flavor}. 
    Focus on "Gaming Utility" (e.g., easy to eat with one hand, no grease on controllers).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          instructions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          gamingUtility: { type: Type.STRING, description: "Why this snack is good for gaming" }
        },
        required: ["name", "description", "ingredients", "instructions", "gamingUtility"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateSnackImage = async (recipe: SnackRecipe): Promise<string | undefined> => {
  const prompt = `A professional food photography close-up shot of ${recipe.name}. ${recipe.description}. High quality, cyberpunk lighting with neon purple and blue accents, bokeh background of a gaming setup. Cinematic lighting, mouth-watering.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return undefined;
};

export const generateSnackAudio = async (recipe: SnackRecipe): Promise<string | undefined> => {
  const prompt = `Say enthusiastically in the style of a high-energy gaming commentator: "Listen up gamers! Check out the ${recipe.name}. ${recipe.description}. It's the ultimate power-up for your session because ${recipe.gamingUtility}. GG WP!"`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

// Audio Utilities
export const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
