import { message as staticMessage, Modal } from "antd";
import type { MessageInstance } from "antd/es/message/interface";
import type { HookAPI } from "antd/es/modal/useModal";

let appMessage: MessageInstance | undefined;
let appModal: HookAPI | undefined;

export const setAppMessage = (nextMessage: MessageInstance) => {
  appMessage = nextMessage;
};

export const setAppModal = (nextModal: HookAPI) => {
  appModal = nextModal;
};

const currentMessage = () => {
  if (appMessage) return appMessage;
  return staticMessage;
};

const currentModal = () => {
  if (appModal) return appModal;
  return Modal;
};

export const message: MessageInstance = {
  info: (...args) => currentMessage().info(...args),
  success: (...args) => currentMessage().success(...args),
  error: (...args) => currentMessage().error(...args),
  warning: (...args) => currentMessage().warning(...args),
  loading: (...args) => currentMessage().loading(...args),
  open: (...args) => currentMessage().open(...args),
  destroy: (...args) => currentMessage().destroy(...args),
};

export const modal = {
  info: (...args: Parameters<HookAPI["info"]>) => currentModal().info(...args),
  success: (...args: Parameters<HookAPI["success"]>) =>
    currentModal().success(...args),
  error: (...args: Parameters<HookAPI["error"]>) => currentModal().error(...args),
  warning: (...args: Parameters<HookAPI["warning"]>) =>
    currentModal().warning(...args),
  confirm: (...args: Parameters<HookAPI["confirm"]>) =>
    currentModal().confirm(...args),
};
