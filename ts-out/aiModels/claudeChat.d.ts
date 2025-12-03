import type { ContentBlock } from "@anthropic-ai/sdk/resources/messages/messages.js";
import type { ChatCompletionTool, ChatCompletionToolChoiceOption } from "openai/resources/chat/completions";
import { BaseChatModel } from "./baseChatModel.js";
export declare class ClaudeChat extends BaseChatModel {
    private client;
    private usingBedrock;
    private usingVertex;
    private maxThinkingTokens?;
    config: PsAiModelConfig;
    constructor(config: PsAiModelConfig);
    generate(messages: PsModelMessage[], streaming?: boolean, streamingCallback?: Function, media?: {
        mimeType: string;
        data: string;
    }[], tools?: ChatCompletionTool[], toolChoice?: ChatCompletionToolChoiceOption | "auto", allowedTools?: string[]): Promise<PsBaseModelReturnParameters | undefined>;
    private formatMessages;
    private buildUserContentBlocks;
    private buildAssistantContentBlocks;
    private buildToolResultBlock;
    private attachMediaBlocks;
    private toImageBlock;
    private buildTools;
    private mapToolChoice;
    private normalizeToolInput;
    private extractToolCalls;
    private mergeToolCalls;
    private mapReasoningEffortToThinkingBudget;
    getTextTypeFromContent(content: ContentBlock[]): string;
    getEstimatedNumTokensFromMessages(messages: PsModelMessage[]): Promise<number>;
}
export default ClaudeChat;
//# sourceMappingURL=claudeChat.d.ts.map