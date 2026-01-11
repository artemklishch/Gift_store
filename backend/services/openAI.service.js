import OpenAI from "openai";
import { serverLog } from "../util/helpers.js";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

class OpenAIService {
    async fetchGiftsFromOpenAI(friendsData) {
        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "user",
                        content:
                            `Suggest exactly 10 practical tech gift ideas for a ${friendsData.age}-year-old ${friendsData.sex} ${friendsData.job}, nationality - ${friendsData.national}. ` +
                            "Include approximate price in USD. Return ONLY valid JSON with this structure: " +
                            '{"gifts": [{"name": string, "description": string, "price": number}, ...]}',
                    },
                ],
                response_format: {
                    type: "json_schema",
                    json_schema: {
                        name: "gift_list",
                        strict: true,
                        schema: {
                            type: "object",
                            properties: {
                                gifts: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            name: { type: "string" },
                                            description: { type: "string" },
                                            price: { type: "number" },
                                        },
                                        required: ["name", "description", "price"],
                                        additionalProperties: false,
                                    },
                                },
                            },
                            required: ["gifts"],
                            additionalProperties: false,
                        },
                    },
                },
                temperature: 0.4,
                max_tokens: 1200,
            });

            const message = completion.choices[0].message;
            if (!message.content) {
                throw new Error("No content in response");
            }
            const parsed = JSON.parse(message.content)
            if (!parsed || !Array.isArray(parsed.gifts)) {
                throw new Error("Response does not contain valid 'gifts' array");
            }
            return parsed.gifts;
        } catch (err) {
            serverLog("Failed generating gifts", err)
        }
    }
}

export default new OpenAIService();