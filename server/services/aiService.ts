import OpenAI from "openai";
import { HazardAnalysis } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export class AIService {
  async analyzeHazardReport(text: string): Promise<HazardAnalysis> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are an expert marine hazard analyst for India's coastline. Analyze the given text and classify it into one of these ocean hazard categories:
            - tsunami: Seismic sea waves, earthquake-related ocean disturbances
            - oil-spill: Oil pollution, contamination in water
            - high-waves: Dangerous surf conditions, rough seas
            - storm-surge: Storm-related water level rise, cyclone effects  
            - coastal-erosion: Beach/coastline degradation
            - general: Other marine observations or non-hazardous reports

            Provide your analysis as JSON with these fields:
            - predicted_category: one of the categories above
            - confidence: number between 0 and 1 indicating prediction confidence
            - is_hazard: boolean indicating if this represents an actual hazard requiring attention

            Consider Indian coastal geography, monsoon patterns, and common regional hazards.`
          },
          {
            role: "user",
            content: text,
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        predicted_category: result.predicted_category || 'general',
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        is_hazard: Boolean(result.is_hazard)
      };
    } catch (error) {
      console.error("AI analysis error:", error);
      // Fallback to keyword-based analysis
      return this.fallbackAnalysis(text);
    }
  }

  private fallbackAnalysis(text: string): HazardAnalysis {
    const lowercaseText = text.toLowerCase();
    const hazardKeywords = {
      'tsunami': ['tsunami', 'seismic', 'earthquake', 'tidal wave'],
      'oil-spill': ['oil', 'spill', 'pollution', 'contamination', 'slick'],
      'high-waves': ['high waves', 'rough sea', 'heavy surf', 'dangerous waves'],
      'storm-surge': ['storm', 'surge', 'cyclone', 'hurricane', 'typhoon'],
      'coastal-erosion': ['erosion', 'beach loss', 'coast', 'sand', 'shoreline']
    };

    let bestMatch = 'general';
    let maxScore = 0;

    Object.entries(hazardKeywords).forEach(([category, keywords]) => {
      const score = keywords.reduce((acc, keyword) => {
        return acc + (lowercaseText.includes(keyword) ? 1 : 0);
      }, 0);
      
      if (score > maxScore) {
        maxScore = score;
        bestMatch = category as any;
      }
    });

    return {
      predicted_category: bestMatch as any,
      confidence: Math.min(0.8, 0.3 + (maxScore * 0.15)),
      is_hazard: maxScore > 0
    };
  }

  async generateChatResponse(message: string, language: string = 'en'): Promise<string> {
    try {
      const systemPrompt = language === 'hi' 
        ? `आप एक समुद्री सुरक्षा सहायक हैं जो भारतीय तटीय क्षेत्रों में समुद्री खतरों के बारे में जानकारी प्रदान करते हैं। सुनामी, तेल रिसाव, ऊंची लहरों, तूफानी लहर और तटीय कटाव के बारे में सुरक्षा सलाह दें। हिंदी में उत्तर दें।`
        : `You are a marine safety assistant providing information about ocean hazards along India's coastline. Provide safety advice about tsunamis, oil spills, high waves, storm surges, and coastal erosion. Keep responses helpful, concise, and focused on safety. Always prioritize user safety in your recommendations.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: message,
          },
        ],
        max_completion_tokens: 150,
      });

      return response.choices[0].message.content || "I apologize, I couldn't process your request. Please try again.";
    } catch (error) {
      console.error("Chat response error:", error);
      return this.getFallbackResponse(message, language);
    }
  }

  private getFallbackResponse(message: string, language: string): string {
    const lowercaseMessage = message.toLowerCase();
    
    if (language === 'hi') {
      if (lowercaseMessage.includes('सुनामी') || lowercaseMessage.includes('tsunami')) {
        return '🚨 सुनामी चेतावनी के दौरान पानी से दूर रहें। तुरंत ऊंची जगह पर चले जाएं। स्थानीय निकासी आदेशों का पालन करें।';
      } else if (lowercaseMessage.includes('तेल') || lowercaseMessage.includes('oil')) {
        return '🛢️ तेल रिसाव सुरक्षा: त्वचा से संपर्क से बचें। दूषित पानी में न जाएं। तुरंत स्थानीय अधिकारियों को रिपोर्ट करें।';
      } else if (lowercaseMessage.includes('लहर') || lowercaseMessage.includes('wave')) {
        return '🌊 ऊंची लहर सुरक्षा: चट्टानी तटों और घाटों से दूर रहें। समुद्र से कभी मुंह न मोड़ें। लहरें अप्रत्याशित हो सकती हैं।';
      }
      return '🤖 मैं समुद्री सुरक्षा के सवालों में मदद कर सकता हूं। सुनामी, तेल रिसाव, या ऊंची लहरों के बारे में पूछें।';
    }

    if (lowercaseMessage.includes('tsunami')) {
      return '🚨 Tsunami safety: Drop, Cover, Hold during earthquake. If near coast, evacuate immediately to high ground. Do not return until authorities say it\'s safe.';
    } else if (lowercaseMessage.includes('oil')) {
      return '🛢️ Oil spill safety: Avoid contact with skin. Do not enter contaminated water. Report the spill to local authorities immediately.';
    } else if (lowercaseMessage.includes('wave')) {
      return '🌊 High wave safety: Stay away from rocky coastlines and piers. Never turn your back on the ocean. Waves can be unpredictable.';
    } else if (lowercaseMessage.includes('help') || lowercaseMessage.includes('safety')) {
      return '🌊 Stay away from the water during tsunami warnings. Move to higher ground immediately. Always follow local evacuation orders.';
    }
    
    return '🤖 I can help with ocean safety questions. Try asking about tsunamis, oil spills, or high waves.';
  }
}

export const aiService = new AIService();
