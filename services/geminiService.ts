import { GoogleGenAI, Type } from "@google/genai";

// --- Local Storage Keys ---
const STORAGE_KEY_API = 'nutrisnap_custom_api_key';
const STORAGE_KEY_USAGE = 'nutrisnap_daily_usage';

// --- Usage Tracking Helpers ---
export const getDailyUsage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_USAGE);
    if (!data) return 0;
    
    const parsed = JSON.parse(data);
    const today = new Date().toISOString().split('T')[0];
    
    // Reset if it's a new day
    if (parsed.date !== today) {
      localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: 0 }));
      return 0;
    }
    
    return parsed.count;
  } catch {
    return 0;
  }
};

export const incrementDailyUsage = () => {
  try {
    const current = getDailyUsage();
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: current + 1 }));
  } catch (e) {
    console.error("Failed to update usage stats", e);
  }
};

export const setCustomApiKey = (key: string) => {
  if (key) {
    localStorage.setItem(STORAGE_KEY_API, key);
  } else {
    localStorage.removeItem(STORAGE_KEY_API);
  }
};

export const getCustomApiKey = () => {
  return localStorage.getItem(STORAGE_KEY_API);
};

// --- Schema Definitions ---

// Schema for structured output
const foodAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    food_name: {
      type: Type.STRING,
      description: "A short, descriptive name of the food item identified.",
    },
    portion_estimation: {
      type: Type.STRING,
      description: "Estimated portion size (e.g., '1 medium bowl', '2 slices').",
    },
    calories: {
      type: Type.NUMBER,
      description: "Estimated total calories.",
    },
    protein_g: {
      type: Type.NUMBER,
      description: "Estimated protein in grams.",
    },
    carbs_g: {
      type: Type.NUMBER,
      description: "Estimated carbohydrates in grams.",
    },
    fat_g: {
      type: Type.NUMBER,
      description: "Estimated fat in grams.",
    },
    health_score: {
      type: Type.NUMBER,
      description: "A health rating from 1 (unhealthy) to 10 (super healthy) based on nutritional value and processing.",
    },
    vitamins: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-5 major vitamins or minerals present (e.g. 'Vitamin C', 'Iron', 'Calcium').",
    },
    confidence_score: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 1.",
    },
  },
  required: ["food_name", "calories", "protein_g", "carbs_g", "fat_g", "health_score", "vitamins"],
};

const nutrientSearchSchema = {
  type: Type.OBJECT,
  properties: {
    results: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          unit: { type: Type.STRING, description: "mg, mcg, IU, etc." },
          rdi: { type: Type.NUMBER, description: "Recommended Daily Intake value number only" },
          description: { type: Type.STRING, description: "Short, clear description of functions." },
          sources: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 3-5 specific FOOD ingredients rich in this nutrient (e.g. 'Salmon', 'Spinach', 'Almonds'). DO NOT list organizations, government bodies, websites, or citations."
          },
          category: { type: Type.STRING, enum: ["Vitamin", "Mineral", "Other"] }
        },
        required: ["name", "unit", "rdi", "description", "sources", "category"]
      }
    }
  }
};

const getAIClient = () => {
  // Check for custom user key first, fallback to env key
  const customKey = getCustomApiKey();
  const apiKey = customKey || import.meta.env.VITE_API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key not found. Please add a key in Settings.");
  }
  return new GoogleGenAI({ apiKey });
}

export const analyzeFoodWithGemini = async (
  promptText: string,
  imageBase64?: string
) => {
  const ai = getAIClient();
  const model = "gemini-2.5-flash"; // Efficient for vision + text tasks

  const parts: any[] = [];
  
  // Add image if available
  if (imageBase64) {
    // Strip prefix if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = imageBase64.includes(",") 
      ? imageBase64.split(",")[1] 
      : imageBase64;

    parts.push({
      inlineData: {
        mimeType: "image/jpeg", // Assuming jpeg for simplicity in this context
        data: cleanBase64,
      },
    });
  }

  // Add text prompt
  parts.push({
    text: `Analyze the food in this ${imageBase64 ? 'image' : 'text description'}. 
    ${promptText ? `Additional user context: "${promptText}".` : ''}
    Identify the main food item. Estimate calories and macros based on standard serving sizes if not specified.
    Rate its healthiness (1-10) and list key vitamins/minerals.
    Be realistic but generous with estimations to avoid under-reporting.`,
  });

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: foodAnalysisSchema,
        systemInstruction: "You are an expert nutritionist AI. Your goal is to accurately estimate nutritional content from visual or textual inputs.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    incrementDailyUsage(); // Track success
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const searchNutrientsWithGemini = async (query: string) => {
  const ai = getAIClient();
  const model = "gemini-2.5-flash";

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: `User search query: "${query}".
      
      Task:
      1. If the query is a Nutrient (e.g. "Zinc", "Vitamin K"), return details for that specific nutrient.
      2. If the query is a Food (e.g. "Avocado", "Steak"), return the top 3 most prominent nutrients found in it.
      3. If the query is a Health Benefit (e.g. "Eye health"), return nutrients that support it (e.g. Vit A).
      
      Return a JSON object with a 'results' array containing NutrientInfo objects.
      IMPORTANT: For 'sources', only list edible food items. Do NOT list citations like 'NIH' or 'WHO'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: nutrientSearchSchema,
        systemInstruction: "You are a nutritional database. Provide accurate scientific data for vitamins and minerals. When listing sources, ONLY provide food examples.",
      },
    });

    const text = response.text;
    if (!text) return [];
    
    incrementDailyUsage(); // Track success
    const data = JSON.parse(text);
    return data.results || [];
  } catch (error) {
    console.error("Gemini Nutrient Search Error:", error);
    return [];
  }
};