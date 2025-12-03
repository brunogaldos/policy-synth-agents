import type { ChatCompletionTool, ChatCompletionToolChoiceOption } from "openai/resources/chat/completions";
import { BaseChatModel } from "./baseChatModel.js";
/**
 * Interface-compatible with OpenAiChat, but uses the Responses API.
 * - Flattens Chat Completions tool defs -> Responses tool defs
 * - Uses previous_response_id for reasoning models (with store: true)
 */
export declare class OpenAiResponses extends BaseChatModel {
    private client;
    private cfg;
    private previousResponseId?;
    private sentToolOutputIds;
    private lastSubmittedMessageCount;
    private usingAzure;
    constructor(config: PsOpenAiModelConfig);
    private attachImagesToLastUserMessage;
    /************************************  Public API  ************************************/
    generate(messages: PsModelMessage[], streaming?: boolean, streamingCallback?: (chunk: string) => void, 
    /** Future vision/audio media input */
    media?: {
        mimeType: string;
        data: string;
    }[], tools?: ChatCompletionTool[], toolChoice?: ChatCompletionToolChoiceOption | "auto", allowedTools?: string[]): Promise<PsBaseModelReturnParameters>;
    /************************************  Helpers  ************************************/
    /**
     * Map Chat Completions tools -> Responses API tools
     * Chat: { type:"function", function:{ name, description, parameters } }
     * Responses: { type:"function", name, description, parameters }
     */
    private mapToolsForResponses;
    /**
     * Map Chat Completions tool_choice -> Responses API tool_choice
     * - "auto" stays "auto"
     * - {type:"function", function:{name}} => {type:"function", name}
     * - "none" passes through as "none" (if caller uses it)
     */
    private mapToolChoiceForResponses;
    private preprocessForResponses;
    private handleStreaming;
    private handleNonStreaming;
    private extractTextFromResponse;
    private extractToolCallsFromResponse;
}
export default OpenAiResponses;
//# sourceMappingURL=openAiResponses.d.ts.map