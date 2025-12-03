import type { GenerateContentResponse } from "@google/genai";
import type { ChatCompletionTool, ChatCompletionToolChoiceOption } from "openai/resources/chat/completions";
import { GoogleGeminiChat } from "./googleGeminiChat.js";
export declare class GoogleGeminiThought extends GoogleGeminiChat {
    private toolCallParts;
    private queuedToolParts;
    private pendingParts;
    private pendingSignature?;
    generate(messages: PsModelMessage[], streaming?: boolean, streamingCallback?: (chunk: string) => void, media?: {
        mimeType: string;
        data: string;
    }[], tools?: ChatCompletionTool[], toolChoice?: ChatCompletionToolChoiceOption | "auto", allowedTools?: string[]): Promise<PsBaseModelReturnParameters>;
    protected buildAssistantToolCallMessage(message: PsModelMessage): {
        role: string;
        parts: any[];
    };
    protected handleStreamChunk(chunk: GenerateContentResponse): void;
    protected handleFinalResponse(response: GenerateContentResponse): void;
    private captureToolCallParts;
    private captureParts;
    private ensureFunctionCallSignature;
    private clonePart;
    private describeParts;
}
export default GoogleGeminiThought;
//# sourceMappingURL=googleGeminiThought.d.ts.map