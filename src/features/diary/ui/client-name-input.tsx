"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useState, type ComponentProps } from "react";

import { Input } from "@/shared/ui/input";

import { matchClients, type KnownClient } from "../lib/match-clients";

type ClientNameInputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string;
  clients: KnownClient[];
  onChange: (name: string) => void;
  onSelectClient: (client: KnownClient) => void;
};

/** Base UI adds two hidden buttons that close the list, with no prop for their English name. */
function nameCloseButtons() {
  for (const button of document.querySelectorAll('[aria-label="Dismiss"]')) {
    button.setAttribute("aria-label", "Закрити підказки");
  }
}

/** A free text field that suggests the master's own clients. */
export function ClientNameInput({
  value,
  clients,
  onChange,
  onSelectClient,
  ...inputProps
}: ClientNameInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const matches = matchClients(clients, value);

  return (
    <Autocomplete.Root
      items={matches}
      filter={null}
      // An open list hides the rest of the form from screen readers, so an empty one stays closed
      open={isOpen && matches.length > 0}
      onOpenChange={setIsOpen}
      value={value}
      onValueChange={onChange}
      itemToStringValue={(client) => client.name}
    >
      <Autocomplete.Input {...inputProps} render={<Input />} />
      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={6} align="start" className="z-50 outline-none">
          <Autocomplete.Popup
            ref={nameCloseButtons}
            className="w-(--anchor-width) min-w-64 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg outline-none"
          >
            <Autocomplete.List aria-label="Твої клієнти">
              {(client: KnownClient) => (
                <Autocomplete.Item
                  key={`${client.name} ${client.phone}`}
                  value={client}
                  className="flex min-h-11 cursor-default flex-wrap items-center gap-x-2.5 rounded-lg px-3 py-1.5 select-none data-highlighted:bg-accent"
                  onClick={() => onSelectClient(client)}
                >
                  <span className="font-semibold wrap-anywhere">{client.name}</span>{" "}
                  <span className="text-sm text-muted-foreground tabular-nums">{client.phone}</span>
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
