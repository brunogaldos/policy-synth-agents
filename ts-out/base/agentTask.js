import { promises as fsp } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { PolicySynthAgent } from "./agent.js";
import { PsAiModelType, PsAiModelSize } from "../aiModelTypes.js";
export var AgentPhase;
(function (AgentPhase) {
    AgentPhase[AgentPhase["START"] = 0] = "START";
    AgentPhase[AgentPhase["PLAN"] = 1] = "PLAN";
    AgentPhase[AgentPhase["CALL_TOOL"] = 2] = "CALL_TOOL";
    AgentPhase[AgentPhase["OBSERVE"] = 3] = "OBSERVE";
    AgentPhase[AgentPhase["FINISH"] = 4] = "FINISH";
})(AgentPhase || (AgentPhase = {}));
export class PolicySynthAgentTask extends PolicySynthAgent {
    TOOLS = [];
    messages = [];
    pendingToolCalls = [];
    phase = AgentPhase.START;
    runDir;
    dirs;
    modelCallOptions = {};
    constructor(agent, memory, taskId) {
        super(agent, memory, 0, 100);
        const here = path.dirname(fileURLToPath(import.meta.url));
        this.runDir = path.join(here, "agent_runs", taskId);
        this.dirs = {
            scratch: path.join(this.runDir, "scratch"),
            memory: path.join(this.runDir, "memory"),
            artifacts: path.join(this.runDir, "artifacts"),
            logs: path.join(this.runDir, "logs"),
        };
        Promise.all(Object.values(this.dirs).map((d) => fsp.mkdir(d, { recursive: true })));
        this.setReasoningEffort(this.reasoningEffort);
    }
    setReasoningEffort(effort) {
        this.modelCallOptions.modelReasoningEffort = effort;
        if (this.modelManager) {
            this.modelManager.reasoningEffort = effort;
        }
    }
    async *run(userMessage, systemPrompt) {
        this.messages.push({ role: "system", message: systemPrompt.trim() });
        this.messages.push({ role: "user", message: userMessage });
        let idx = this.messages.length;
        while (this.phase !== AgentPhase.FINISH) {
            switch (this.phase) {
                case AgentPhase.START:
                    this.phase = AgentPhase.PLAN;
                    break;
                case AgentPhase.PLAN:
                    await this.planningStart();
                    await this.planStep();
                    await this.planningEnd();
                    break;
                case AgentPhase.CALL_TOOL:
                    await this.callToolStep();
                    break;
                case AgentPhase.OBSERVE:
                    this.phase = this.isDone() ? AgentPhase.FINISH : AgentPhase.PLAN;
                    break;
            }
            while (idx < this.messages.length) {
                yield this.messages[idx++];
            }
        }
    }
    async planningStart() {
        this.logger.info("Planning started");
    }
    async planningEnd() {
        this.logger.info("Planning ended");
    }
    isDone() {
        const last = this.messages.at(-1);
        return !!last && last.role === "assistant" && !last.toolCall;
    }
    fs = {
        mktemp: (bucket, prefix = "tmp", ext = ".txt") => {
            const ts = Date.now();
            const rnd = crypto.randomBytes(3).toString("hex");
            return path.join(this.dirs[bucket], `${prefix}-${ts}-${rnd}${ext}`);
        },
        writeText: async (bucket, rel, data) => {
            const file = path.join(this.dirs[bucket], rel);
            await fsp.mkdir(path.dirname(file), { recursive: true });
            await fsp.writeFile(file, data, "utf8");
            return file;
        },
        readText: async (bucket, rel) => {
            return fsp.readFile(path.join(this.dirs[bucket], rel), "utf8");
        },
        writeJSON: async (bucket, rel, obj, pretty = 2) => {
            const txt = JSON.stringify(obj, null, pretty);
            return this.fs.writeText(bucket, rel, txt);
        },
        readJSON: async (bucket, rel) => {
            const txt = await this.fs.readText(bucket, rel);
            return JSON.parse(txt);
        },
        list: async (bucket, rel = "") => {
            const dir = path.join(this.dirs[bucket], rel);
            return fsp.readdir(dir, { withFileTypes: true });
        },
    };
    async planStep() {
        const allow = new Set(this.policy());
        const result = await this.callModel(PsAiModelType.TextReasoning, PsAiModelSize.Large, this.messages, {
            parseJson: false,
            useOpenAiResponsesIfOpenAi: true,
            useThoughtSignatures: true,
            functions: this.TOOLS,
            toolChoice: "auto",
            allowedTools: [...allow],
            ...this.modelCallOptions,
        });
        if (result &&
            typeof result === "object" &&
            Array.isArray(result.toolCalls) &&
            result.toolCalls.length) {
            // Defer emitting assistant tool_call messages until callToolStep,
            // so we can interleave each assistant(tool_call) with its tool response.
            this.pendingToolCalls = result.toolCalls;
            this.phase = AgentPhase.CALL_TOOL;
        }
        else {
            const text = typeof result === "string" ? result : JSON.stringify(result);
            this.messages.push({ role: "assistant", message: text });
            this.phase = AgentPhase.OBSERVE;
        }
    }
    async callToolStep() {
        const calls = this.pendingToolCalls;
        this.pendingToolCalls = [];
        const allow = new Set(this.policy());
        // Run all tools in parallel to keep performance
        const toolResults = await Promise.all(calls.map(async (call) => {
            if (!allow.has(call.name)) {
                this.logger.error(`Policy violation: attempted to call disallowed tool ${call.name}`);
                const msg = `Tool ${call.name} is not allowed by policy`;
                return {
                    role: "tool",
                    name: call.name,
                    message: msg,
                    toolCallId: call.id,
                };
            }
            const result = await this.runTool(call.name, call.arguments);
            return {
                role: "tool",
                name: call.name,
                message: result,
                toolCallId: call.id,
            };
        }));
        // Interleave messages to satisfy the API:
        // assistant(tool_call) → tool(response) for each call
        for (const call of calls) {
            this.messages.push({ role: "assistant", message: "", toolCall: call });
            const toolMsg = toolResults.find((m) => m.toolCallId === call.id);
            this.messages.push(toolMsg ?? {
                role: "tool",
                name: call.name,
                message: `No tool result available for call id ${call.id}`,
                toolCallId: call.id,
            });
        }
        this.phase = AgentPhase.OBSERVE;
    }
    async runTool(name, args) {
        const artefact = await this.fs.writeJSON("artifacts", `${name}.json`, args);
        return `stored artefact at ${artefact}`;
    }
}
//# sourceMappingURL=agentTask.js.map