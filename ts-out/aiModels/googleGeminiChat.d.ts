import { GoogleGenAI, GenerateContentParameters, GenerateContentResponse, HarmBlockThreshold, HarmCategory } from "@google/genai";
import type { ChatCompletionTool, ChatCompletionToolChoiceOption } from "openai/resources/chat/completions";
import { BaseChatModel } from "./baseChatModel.js";
export declare class GoogleGeminiChat extends BaseChatModel {
    readonly ai: GoogleGenAI;
    readonly modelName: string;
    constructor(config: PsAiModelConfig);
    protected buildContents(messages: PsModelMessage[], media?: {
        mimeType: string;
        data: string;
    }[]): GenerateContentParameters["contents"];
    protected buildAssistantToolCallMessage(message: PsModelMessage): {
        role: string;
        parts: any[];
    };
    parseToolResponse(message: string): Record<string, unknown>;
    tokensOut(usage?: any): number;
    logTokens(tokensIn: number, tokensOut: number, cached: number): Promise<void>;
    static safetySettings: {
        category: HarmCategory;
        threshold: HarmBlockThreshold;
    }[];
    assertGeminiNotBlocked(response: GenerateContentResponse): void;
    generate(messages: PsModelMessage[], streaming?: boolean, streamingCallback?: (chunk: string) => void, media?: {
        mimeType: string;
        data: string;
    }[], tools?: ChatCompletionTool[], toolChoice?: ChatCompletionToolChoiceOption | "auto", allowedTools?: string[]): Promise<PsBaseModelReturnParameters>;
    protected handleStreamChunk(_chunk: GenerateContentResponse): void;
    protected handleFinalResponse(_response: GenerateContentResponse): void;
}
//# sourceMappingURL=googleGeminiChat.d.ts.map