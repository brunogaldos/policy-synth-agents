import type { ChatCompletionFunctionTool } from "openai/resources/chat/completions";
import { PolicySynthAgent } from "./agent.js";
import { PsAgent } from "../dbModels/agent.js";
export declare enum AgentPhase {
    START = 0,
    PLAN = 1,
    CALL_TOOL = 2,
    OBSERVE = 3,
    FINISH = 4
}
export type ToolSpec = ChatCompletionFunctionTool;
export declare abstract class PolicySynthAgentTask extends PolicySynthAgent {
    protected readonly TOOLS: ToolSpec[];
    protected readonly messages: PsModelMessage[];
    protected pendingToolCalls: ToolCall[];
    protected phase: AgentPhase;
    readonly runDir: string;
    protected readonly dirs: Record<"scratch" | "memory" | "artifacts" | "logs", string>;
    modelCallOptions: PsCallModelOptions;
    constructor(agent: PsAgent, memory: PsAgentMemoryData, taskId: string);
    setReasoningEffort(effort: "low" | "medium" | "high"): void;
    run(userMessage: string, systemPrompt: string): AsyncIterableIterator<PsModelMessage>;
    protected abstract policy(): readonly string[];
    protected planningStart(): Promise<void>;
    protected planningEnd(): Promise<void>;
    protected isDone(): boolean;
    protected readonly fs: {
        mktemp: (bucket: keyof PolicySynthAgentTask["dirs"], prefix?: string, ext?: string) => string;
        writeText: (bucket: keyof PolicySynthAgentTask["dirs"], rel: string, data: string) => Promise<string>;
        readText: (bucket: keyof PolicySynthAgentTask["dirs"], rel: string) => Promise<string>;
        writeJSON: (bucket: keyof PolicySynthAgentTask["dirs"], rel: string, obj: unknown, pretty?: number) => Promise<string>;
        readJSON: (bucket: keyof PolicySynthAgentTask["dirs"], rel: string) => Promise<any>;
        list: (bucket: keyof PolicySynthAgentTask["dirs"], rel?: string) => Promise<import("fs").Dirent<string>[]>;
    };
    protected planStep(): Promise<void>;
    protected callToolStep(): Promise<void>;
    protected runTool(name: string, args: Record<string, unknown>): Promise<string>;
}
//# sourceMappingURL=agentTask.d.ts.map