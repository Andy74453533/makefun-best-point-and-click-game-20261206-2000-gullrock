// Dialogue: every line anyone speaks. Bram remembers what Wren has done, so
// his greeting changes as the night goes on; Wren talks to herself when she
// examines things alone.
export function bramLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      'Bram: There she burns. Gullrock remembers how to shine, girl.',
      'Bram: You did what I could not. The Merryweather will see us now.',
    ];
  }
  if (f.doorUnlocked) {
    return [
      'Bram: Up the stairs, then. Oil the wick first — a dry wick only smokes.',
      'Bram: And mind the wind on the gallery. It has taken better keepers than me.',
    ];
  }
  if (f.keyTaken && f.oilTaken) {
    return [
      'Bram: Key and oil both. You learn fast, Wren.',
      'Bram: The tower door takes the brass key. The lamp takes the oil, then a spark.',
    ];
  }
  if (f.keyTaken) {
    return [
      'Bram: The brass key — good. But a lamp with no oil is a cold ornament.',
      'Bram: The oil can sits on the shelf by the window. Take it, and mind the step.',
    ];
  }
  if (f.oilTaken) {
    return [
      'Bram: Oil, yes. But the tower door is locked, and the key hangs by it.',
      'Bram: Take the brass key from its hook. It has waited thirty years for a hand.',
    ];
  }
  if (f.metBram) {
    return [
      'Bram: The storm is an hour out, and the great lamp is dark. That cannot stand.',
      'Bram: The key hangs by the tower door. The oil can is on the shelf. Go on, girl.',
    ];
  }
  return [
    'Bram: Wren. There you are. The storm is coming and the great lamp is dark.',
    'Bram: My legs are done climbing, so the night is yours. Key by the door, oil on the shelf.',
  ];
}

export function wrenAside(state, topic) {
  switch (topic) {
    case 'window-cottage':
      return state.flags.sawShip
        ? ['Wren: The Merryweather is out there, running for the rocks. The lamp has to burn.']
        : ['Wren: Rain on the glass, and the sea gone iron-grey. Somewhere out there, a ship.'];
    case 'logbook':
      return state.flags.readLogbook
        ? ['Wren: "Light the lamp before the storm, or the rocks will take another." Bram wrote that twice.']
        : ['Wren: Bram\'s logbook. Last entry: "Lamp dark. Legs gone. Wren will know what to do."'];
    case 'door-locked':
      return ['Wren: Locked. The brass key on its hook should fit — if I had it.'];
    case 'door-unlocked':
      return ['Wren: The key turns. Salt and thirty years of rust, but it turns.'];
    case 'lamp-dry':
      return ['Wren: The great lamp, cold and dry. It needs oil first — then a spark.'];
    case 'lamp-oiled':
      return ['Wren: The wick drinks the oil. Now it only wants a spark.'];
    case 'lamp-lit':
      return ['Wren: Light! The beam is out over the sea. The Merryweather will see it.'];
    case 'flint':
      return ['Wren: A flint striker, left on the ledge. One good spark is all it takes.'];
    case 'ship':
      return ['Wren: There — the Merryweather, sails reefed, running for the rocks. Light the lamp!'];
    default:
      return ['Wren: ...'];
  }
}
