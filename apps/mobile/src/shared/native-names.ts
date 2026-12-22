import type { AppMobileMessages } from "@openbot/i18n/mobile";

type KeyOfEnglishText = {
  readonly [Key in keyof AppMobileMessages as AppMobileMessages[Key] & string]?: Key;
};

export const NATIVE_NAMES = {
  "Needs you": "mobile.widget.needsYou.title",
  "See the agents that wait for your approval or answer.": "mobile.widget.gallery.needsYou",
  Agents: "mobile.widget.agents.title",
  "Open the chat of a pinned agent and see its state.": "mobile.widget.gallery.agents",
  Agent: "mobile.settings.shortcuts.agent",
  "Choose the agent that the small widget shows.": "mobile.widget.gallery.agentChoice",
  "First pinned agent": "mobile.widget.agents.first",
  "Recent chats": "mobile.widget.chats.title",
  "Read the newest replies of your agents.": "mobile.widget.gallery.chats",
  Routines: "mobile.widget.routines.title",
  "See the next routine runs and the last run that failed.": "mobile.widget.gallery.routines",
  "Custom widget": "mobile.widget.gallery.custom",
  "Show a widget that an agent made for you. Ask an agent in a chat to make one.": "mobile.widget.gallery.customDetail",
  Widget: "mobile.widget.custom.settings.detailTitle",
  "Choose the widget to show.": "mobile.widget.gallery.customChoice",
  "Newest widget": "mobile.widget.custom.newest",
  "Ask your agent": "mobile.widget.gallery.ask",
  "Ask the agent that you chose in Settings > Shortcuts, add a photo, dictate or start a voice conversation.":
    "mobile.widget.gallery.askDetail",
  "List Agents": "mobile.settings.shortcuts.list.title",
  "Shows your OpenBot agents. A tap on an agent opens its chat. The message button sends a message, and the app does not open.":
    "mobile.settings.shortcuts.list.description",
  "Send Message": "mobile.settings.shortcuts.message.title",
  "Sends a message to the agent that you chose in OpenBot Settings > Shortcuts. The app does not open.":
    "mobile.settings.shortcuts.message.description",
  Message: "mobile.settings.shortcuts.message.parameter",
  "What should it say?": "mobile.settings.shortcuts.message.question",
  "Send {message} to my agent": "mobile.settings.shortcuts.message.summary",
  "Open Agent": "mobile.settings.shortcuts.open.title",
  "Opens the chat of the agent that you chose in OpenBot Settings > Shortcuts.":
    "mobile.settings.shortcuts.open.description",
  "Talk to Agent": "mobile.settings.shortcuts.talk.title",
  "Starts a voice conversation with the agent that you chose in OpenBot Settings > Shortcuts.":
    "mobile.settings.shortcuts.talk.description",
} as const satisfies KeyOfEnglishText;
