// @description Animates letters as you type and delete, with a smooth gliding cursor. Port of bleelblep's Text Animation (GPL-3.0), modified 2026-12-29
// @version 0.1.15
// @author bleelblep
// @permissions native
// @platform android

const URL = "https://github.com/YOUR_USERNAME/sunbird-text-animation/releases/download/v0.1.0/libtextanim-arm64.so";
const SHA = "93b8750854c44d016fd94cbf90faea5d310cfb87c898cab7cfe38eec8f3338ef";

let library;

const push = (patch) => {
  if (library === undefined) return;
  const state = {};
  for (const key of Object.keys(schema)) {
    if (schema[key].type !== "button" && schema[key].type !== "notice") state[key] = settings[key];
  }
  const answer = phoenix.native.call(library, "configure", JSON.stringify({ ...state, ...patch }));
  if (answer !== "ok") {
    phoenix.log("native:", answer);
    phoenix.ui.toast("Text Animation: " + answer);
  }
};

const toggle = (key, title, description, value) => [key, { type: "switch", title, description, default: value, onChange: (v) => push({ [key]: v }) }];
const slider = (key, title, min, max, step, value, description) => [key, { type: "slider", title, description, min, max, step, default: value, onChange: (v) => push({ [key]: Math.round(v / step) * step }) }];

const schema = Object.fromEntries([
  toggle("typing", "Animate new letters", "Each letter fades in at its spot. Pastes ripple in one after another.", true),
  toggle("slide", "Slide up", "Rises into place from a little below.", true),
  toggle("blur", "Unblur", "Starts blurry and comes into focus.", true),
  toggle("pop", "Pop", "Grows in with a little bounce.", false),
  toggle("tilt", "Tilt", "Swings upright as it lands.", false),
  slider("duration", "Speed (ms per letter)", 120, 900, 20, 320),
  slider("slideDp", "Slide distance", 2, 30, 1, 10),
  slider("popAmount", "Pop strength (%)", 25, 200, 5, 100),
  slider("tiltAmount", "Tilt strength (%)", 25, 200, 5, 100),
  ["deleteFx", {
    type: "select",
    title: "Deleting",
    options: [{ value: "drop", label: "Letters fall away" }, { value: "dust", label: "Turn to dust" }, { value: "off", label: "Nothing" }],
    default: "drop",
    onChange: (v) => push({ deleteFx: v }),
  }],
  toggle("cursor", "Gliding cursor", "The cursor slides to where you type or tap, and fades instead of blinking.", true),
  toggle("cursorTrail", "Stretchy trail", "Stretches out behind itself as it moves.", true),
  slider("cursorSpeed", "Cursor speed", 6, 40, 1, 18, "Higher catches up faster."),
  toggle("everywhere", "Every text field", "Search, profile and settings boxes too, not just the message box. Password fields never animate.", false),
  ["credit", { type: "notice", title: "Made by bleelblep" }],
]);

const settings = phoenix.settings.define(schema);

if (phoenix.native) {
  phoenix.native
    .load(URL, SHA)
    .then((id) => {
      library = id;
      push({});
    })
    .catch((error) => {
      phoenix.log("load failed:", String(error));
      phoenix.ui.toast("Text Animation failed to load: " + error);
    });
}
