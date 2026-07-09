import type { AgentTool } from '@earendil-works/pi-agent-core';
import { Type } from '@earendil-works/pi-ai';
import { describe, expect, it } from 'vitest';
import { createDefaultTools, type SessionToolFactory } from '../src/index.ts';
import { createNoopSessionEnv } from './fixtures/session-env.ts';

const DEFAULT_TOOL_NAMES = ['read', 'write', 'edit', 'bash', 'grep', 'glob'];

const EchoParams = Type.Object({ text: Type.String() });

const echoTool: AgentTool<typeof EchoParams> = {
	name: 'echo',
	label: 'Echo',
	description: 'Echo the input back.',
	parameters: EchoParams,
	execute: async (_toolCallId, params) => ({
		content: [{ type: 'text', text: params.text }],
		details: { text: params.text },
	}),
};

describe('createDefaultTools()', () => {
	it('returns the framework default sandbox tool set', () => {
		const tools = createDefaultTools(createNoopSessionEnv());

		expect(tools.map((tool) => tool.name)).toEqual(DEFAULT_TOOL_NAMES);
	});

	it('lets a sandbox tools factory compose the defaults with its own tools', async () => {
		const factory: SessionToolFactory = (env, options) => [
			...createDefaultTools(env, options),
			echoTool,
		];

		const tools = factory(createNoopSessionEnv(), { subagents: {} });

		expect(tools.map((tool) => tool.name)).toEqual([...DEFAULT_TOOL_NAMES, 'echo']);

		const echo = tools.find((tool) => tool.name === 'echo');
		const result = await echo?.execute('call', { text: 'still here' });
		expect(result?.content).toEqual([{ type: 'text', text: 'still here' }]);
	});
});
