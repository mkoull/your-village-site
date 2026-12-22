import React, { useState } from "react";
import { Platform, Share, Text, TextInput, View } from "react-native";
import { ideas, serviceFor } from "../domain/catalog";
import { favours, offerMessage } from "../domain/offer";
import { Sheet, Button, Chip } from "./Elements";
import { s, c } from "./theme";

function MessageEditor({
  initial,
  onEdit,
}: {
  initial: string;
  onEdit?: (text: string) => void;
}) {
  const [message, setMessage] = useState(initial);
  const [note, setNote] = useState("");
  const copy = Platform.OS === "web" && !navigator.share;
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
          onEdit?.(value);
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
    </>
  );
}

export function AskSomeone({
  slug,
  title = "Ask someone I know",
}: {
  slug: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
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
        onClose={() => setOpen(false)}
      >
        {open && <MessageEditor key={slug} initial={ideas[slug].ask} />}
      </Sheet>
    </>
  );
}

export function ReplyToOffer() {
  const [open, setOpen] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);
  const [draft, setDraft] = useState<string>();
  const [preview, setPreview] = useState(false);
  function close() {
    setOpen(false);
    setPreview(false);
    setPicks([]);
    setDraft(undefined);
  }
  return (
    <>
      <Button
        secondary
        title="Reply to an offer of help"
        icon="share"
        onPress={() => setOpen(true)}
      />
      <Sheet
        open={open}
        onClose={close}
        title={preview ? "Your reply" : "What could they do?"}
      >
        {open &&
          (preview ? (
            <>
              <MessageEditor
                initial={draft ?? offerMessage(picks)}
                onEdit={setDraft}
              />
              <Button
                title="Change my choices"
                secondary
                onPress={() => {
                  setPreview(false);
                }}
              />
            </>
          ) : (
            <>
              <Text style={s.body}>
                Choose up to three things. We’ll put them into one text so your
                friend can choose what suits them. Nothing else from your plan
                is included.
              </Text>
              {draft !== undefined && (
                <Text style={s.small}>
                  Changing a choice will replace your edited text with a new
                  draft.
                </Text>
              )}
              <View style={s.wrap}>
                {favours.map(({ slug, label }) => {
                  const selected = picks.includes(slug);
                  return (
                    <Chip
                      key={slug}
                      title={label}
                      selected={selected}
                      disabled={!selected && picks.length >= 3}
                      onPress={() => {
                        setDraft(undefined);
                        setPicks((prev) =>
                          prev.includes(slug)
                            ? prev.filter((s) => s !== slug)
                            : prev.length < 3
                              ? [...prev, slug]
                              : prev,
                        );
                      }}
                    />
                  );
                })}
              </View>
              <Text
                accessibilityLiveRegion="polite"
                style={[s.small, { color: c.forest }]}
              >
                {picks.length === 3
                  ? "Three selected. Remove one to choose another."
                  : `${picks.length} of 3 selected`}
              </Text>
              <Button
                title="Preview my reply"
                disabled={!picks.length}
                icon="arrow"
                onPress={() => setPreview(true)}
              />
            </>
          ))}
      </Sheet>
    </>
  );
}
