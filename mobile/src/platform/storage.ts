import * as SecureStore from "expo-secure-store";
import { createPersistence } from "../domain/persistence";

const options = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
export const persistence = createPersistence({
  get: (key) => SecureStore.getItemAsync(key, options),
  set: (key, value) => SecureStore.setItemAsync(key, value, options),
  remove: (key) => SecureStore.deleteItemAsync(key, options),
});

// Native plans already use the device keychain.
export const browserPlan:
  | {
      isRemembered: () => boolean;
      remember: (
        enabled: boolean,
        state: import("../domain/model").MobileVillage,
      ) => void;
      subscribe: (refresh: () => void) => () => void;
    }
  | undefined = undefined;
