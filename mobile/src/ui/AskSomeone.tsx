import React, { useState } from "react";
import { Platform, Share, Text, TextInput } from "react-native";
import { ideas, serviceFor } from "../domain/catalog";
import { Sheet, Button } from "./Elements";
import { s } from "./theme";

export function AskSomeone({
  slug,
  title = "Ask someone I know",
}: {
  slug: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(ideas[slug]?.ask ?? "");
  const [note, setNote] = useState("");
  const copy = Platform.OS === "web" && !navigator.share;
  function close() {
    setOpen(false);
    setNote("");
    setMessage(ideas[slug].ask);
  }
  async function share(clipboard: boolean = copy) {
    try {
      if (clipboard) {
        await navigator.clipboard.writeText(message.trim());
        setNote("Copied. Paste it into a message when you’re ready.");
      } else if (Platform.OS === "web")
        await navigator.share({ text: message.trim() });
      else await Share.share({ message: message.trim() });
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        setNote("Select the text above and copy it into a message.");
    }
  }
  return (
    <>
      <Button
        title={title}
        icon="share"
        secondary
        onPress={() => setOpen(true)}
      />
      <Sheet
        open={open}
        title={`Ask for help · ${serviceFor(slug)?.shortTitle}`}
        onClose={close}
      >
        <Text style={s.body}>
          Make it sound like you. Only this text goes into your message. You
          choose who gets it.
        </Text>
        <TextInput
          accessibilityLabel="Your message"
          multiline
          value={message}
          onChangeText={(value) => {
            setMessage(value);
            setNote("");
          }}
          style={[
            s.input,
            { minHeight: 156, lineHeight: 23, textAlignVertical: "top" },
          ]}
          maxLength={600}
          autoComplete="off"
        />
        <Button
          title={copy ? "Copy message" : "Choose how to share"}
          disabled={!message.trim()}
          onPress={() => {
            void share();
          }}
          icon="share"
        />
        {Platform.OS === "web" && !copy && (
          <Button
            title="Copy message"
            secondary
            disabled={!message.trim()}
            onPress={() => {
              void share(true);
            }}
          />
        )}
        {note && (
          <Text accessibilityLiveRegion="polite" style={s.body}>
            {note}
          </Text>
        )}
        <Text style={s.small}>
          Closing this draft clears your edits. Village doesn’t send or save it.
        </Text>
      </Sheet>
    </>
  );
}
