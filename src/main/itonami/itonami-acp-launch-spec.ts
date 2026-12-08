import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import type { AcpDialect } from '../acp/acp-dialects/acp-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import type { AcpInstructionsDelivery } from '../acp/launch/acp-instructions'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import type { StructuredAgentSessionHistory } from '../native-chat/conversation-adoption/structured-agent-cli-conversations'
import {
  OPENCODE_MODEL_LISTING_ARGS,
  parseOpenCodeModelListing
} from '../opencode/model-launch/opencode-model-catalog-listing'

const ITONAMI_ACP_DIALECT: AcpDialect = {}

const ITONAMI_SESSION_HISTORY: StructuredAgentSessionHistory = {
  rowAgents: ['itonami'],
  rowSessionId: (link) => link.handle.nativeId,
  parseResumeArgs: (args) => {
    const at = args.indexOf('resume')
    if (at === -1) {
      return null
    }
    const target = args.slice(at + 1).find((token) => !token.startsWith('-'))
    return { target: target ?? null }
  }
}

const deliverItonamiInstructions: AcpInstructionsDelivery = async ({ text }) => ({
  args: ['-c', `run.system_prompt_append=${JSON.stringify(text)}`]
})

export const ITONAMI_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'itonami',
  command: 'itonami',
  args: () => ['acp', '--trust-workspace'],
  env: {},
  dialect: ITONAMI_ACP_DIALECT,
  loginCommand: agentSessionSetupFor('itonami')?.loginCommand ?? [],
  account: directoryAccountBinding('ITONAMI_HOME', (homePath) => join(homePath, '.itonami')),
  installDirectories: ({ homePath }) => [join(homePath, '.local', 'bin')],
  minimumVersions: ['0.1.0'],
  permissionModeConfig: {
    values: { ask: 'promptUnmatched', 'full-access': 'allowAll' }
  },
  modelDiscovery: {
    kind: 'command',
    args: OPENCODE_MODEL_LISTING_ARGS,
    parse: parseOpenCodeModelListing,
    listingNamesConfiguredModel: false
  },
  instructions: deliverItonamiInstructions,
  compaction: true,
  transcriptImport: null,
  sessionHistory: ITONAMI_SESSION_HISTORY,
  keepsEverySession: true
}
