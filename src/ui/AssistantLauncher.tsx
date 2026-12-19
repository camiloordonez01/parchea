export function AssistantLauncher({ onOpen }: { onOpen: () => void }) {
  return <button id="assistant-launcher" className="assistant-launcher" type="button" aria-haspopup="dialog" onClick={onOpen}>Ayúdame a elegir</button>;
}
