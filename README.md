# companion-module-middlethings-middlecontrol

The Middle Control Companion plugin remotely controls the Middle Control software, which drives **Blackmagic, Sony, Canon, Panasonic, Lumix, OBSBOT and Visca cameras** and **DJI gimbals** (via Middle Things APC-R / APC-R Mini / APC-R Mini Lite). It can run on the same device as Middle Control, or on any device on the same network. Connects over TCP on port 11580.

**Features**

- Select the active camera
- Camera control: focus, iris, white balance, tint, gain/ISO, shutter, ND filter, contrast, saturation, black/mid/white levels, auto modes, zebra, false colour, peaking
- Motion control: pan, tilt, roll, zoom, slider, speed, recenter, sleep/wake, Active Track
- Absolute gimbal positions and custom pan/tilt/zoom speed
- Presets: recall, save, stop, choice of settings to recall, transition duration and easing
- Automations: Camera Shake, Zoom Loop and Presets Sequence, with live parameters
- Recording start/stop, per camera or all
- Sony menu navigation, MultiSelector and Custom C1–C6 buttons
- Live View and Multi View windows
- Custom commands (SDK)
- Feedbacks: selected camera, recording, camera and APC-R connection, active preset, autofocus, digital zoom, ND filter, automations, battery level, power source, gimbal asleep
- Variables for camera, gimbal position and sleep, battery, recording time left and automation state
- Monitor all cameras: per-camera variables and feedbacks
- Ready-made Streamdeck+ encoder, focus, battery status and gimbal sleep status button presets
- Automatic discovery of Middle Control on the network, with manual IP as a fallback

## Development

Needs Node 22 and Yarn 4 (`corepack enable`, then `yarn install`). `yarn test` runs the unit tests, `yarn format` formats, `yarn package` builds the module the way the Bitfocus store does. Load the folder as a developer module in Companion to test against a running Middle Control instance.

## Changes

### Unreleased

- Adds a Recording time left variable, in minutes, also per camera (cam3_remaining) (Middle Control 4.2.2 or later)
- Adds Lock to the ATEM Link action: like On, and the ATEM's values are applied to every camera now, then every 5 seconds (Middle Control 5.0 or later)
- Adds a Gimbal sleep variable (Asleep / Awake), also per camera (cam3_gimbal_sleep), and a Gimbal asleep feedback with the optional Camera ID (Middle Control 4.2.2 or later)
- Adds a ready-made Gimbal Sleep / Wake status button in the "Status (buttons)" preset category

### v4.0.2

- Fixed feedbacks with a Camera ID keeping an old camera state when Monitor all cameras is off
- Fixed the variables of a camera removed while the connection was down staying listed after a reconnect
- Adds the variable picker to every text field
- Requires Companion 3.5 or later

### v4.0.1

- Fixes the automated release checks; no change to the module itself

### v4.0.0

- Adds a "Monitor all cameras" option to receive the status of every connected camera, not just the selected one
- Adds per-camera variables (cam3_rec, cam3_af, cam3_iso, …) when Monitor all cameras is on
- Adds an optional Camera ID to the Autofocus, Digital Zoom, Active Preset, ND filter and Automation feedbacks
- Adds Battery, Power source and Battery text variables, also per camera (cam3_bat, cam3_power)
- Adds Battery level and Power source feedbacks, with the optional Camera ID
- Adds a ready-made Battery status button in the "Status (buttons)" preset category
- Adds an ATEM Link On/Off action (Pro)
- Adds decimal pan/tilt speeds below 10% (e.g. 2.5)
- Adds an optional Camera ID to Set Preset Transition Duration
- Adds a "Settings to recall" option to Recall Preset: same as Middle Control, or pick pan/tilt, zoom, focus, iris, ISO and white balance.
- Adds Focus in/out hold actions and a Focus by a Fixed Step action
- Adds ready-made focus buttons in the "Focus (buttons)" preset category
- Adds actions to open and close the Live View and Multi View windows (Multi View requires Pro)
- Adds a Set Preset Transition Easing action and variable
- Adds a Set ND Filter action, an ND Filter variable and an ND filter status feedback
- Focus in/out now step like the app's own focus button and ramp up when held
- Rewrote feedback parsing for speed and reliability; variables now show "-" when a value isn't available
- Still works with older Middle Control versions

### v3.4.0

- Adds an Automations action to start, stop and adjust Camera Shake, Zoom Loop and Presets Sequence
- Adds automation feedbacks and variables (which effect is running, plus the active sequence bank)

### v3.3.0

- **Automatic discovery** — Middle Control now shows up automatically in a dropdown on the config page, so you can pick it instead of typing an IP (choose **Manual** to enter one by hand). Works for Free and Pro; shows each instance by name with Middle Control 3.3.0+.
- **Stop Running Preset** action — stops the running preset on the active camera, or all cameras in All-Cameras mode. Optional Camera ID to target a specific camera.
- **Mid Level, White Level and Preset Completion now update live** (with Middle Control 3.3.0+), so the Mid Level +/- and White Level +/- actions work.
- **Reliability** — safer command handling, no crash if the connection drops mid-send, and a clean reset on disconnect so buttons don't stay stuck lit.

### v3.2.2

- Added ready-made **Streamdeck+ rotary-encoder presets** (Focus, Iris, ISO/Gain, White Balance, Shutter, Tint, Contrast, Saturation, Black Level, Pan/Tilt Speed, Zoom Speed) in the "Encoders (Streamdeck+)" category
- Fixed TCP feedback parsing so messages combined or split by the network are correctly reassembled (more reliable variables & feedbacks)
- Fixed cached parameter state being shared between multiple Middle Control instances
- Hardened command sending against malformed input coming from variables
- Fixed a socket handle leak when the module is restarted or reconfigured
- Fixed Contrast / Saturation / Black Level (Pedestal) (+/-) buttons: they now send raw relative commands so Middle Control applies the exact same step as its on-screen GUI buttons.
- Fixed the White Level variable not clearing on disconnect
- AUTO parameters (White Balance / Tint / Gain / Iris / Shutter / Focus) now show "-" instead of "NaN" in the variables
- Variables now show "-" on startup instead of being blank until the first update
- Fixed the Gimbal "Send Gimbal Action" default (was blank / Tilt Up id typo)
- Removed the unused legacy UDP path; saved "UDP" configurations now connect over TCP automatically

### v3.2.1

- Adds actions for Auto Iris, Auto Shutter, Auto Gain and Auto White Balance for supported cameras
- Adds support for sending camera and gimbal actions to specific camera IDs simultaneously
- Adds feedbacks for APC-R Connection Status, Camera recording (IP) and Camera Connection Status (IP)
- Adds variable with the list of cameras currently connected (over the network)
- Adds variable with the list of cameras currently recording (over the network)
- Adds variable with the list of APC-R, APC-R Mini & APC-R Mini Lite currently connected (over the network)
- Adds option to specify a camera number for some feedbacks so that you can check multiple status at a glance (Recording Status, APC-R Connection Status, Camera Connection Status)

### v3.1.0

- Adds support for remote control of Sony Camera Menus
- Adds support for Sony Multi Selector Control
- Adds support for Digital Zoom toggle
- Adds support for triggering Sony Custom C1-C6 Buttons
- Adds variables for Rec status (Sony) / AF (Sony) / Digital Zoom (Sony) and Currently Active Preset
- Adds feedbacks for Rec status (Sony) / AF (Sony) / Digital Zoom (Sony) and Currently Active Preset

### v2.3.0

- Fix for Iris control not working properly.

### v2.2.0

- Added remote Sleep / Wake mode & Recenter

### v2.1.1

- Fixed Preset Transition Speed not working

### v2.1.0

- Improved action "Send a Custom Gimbal PTZ Absolute Value" which can now send Pan / Tilt / Roll / Zoom instruction in the same action.

### v2.0.1

- Fixed variables not displaying properly in Companion 3

### v2.0.0

- Added Support for Companion 3

### v1.1.9

- Added Support for Preset Completion feedback (in %)

### v1.1.8

- Added Support for custom Preset Pages
- Preset number & cam ID can now be parsed

### v1.1.7

- Fixed Zoom control not properly working
- Fixed White level too slow to change

### v1.1.4

- Added Contrast / Saturation / BlackMidWhite Levels Commands
- Added Support for Dynamic Variables inside action fields
- Added Support for sending custom camera commands
- Added ResetAll CCU command
- Fixed latency issue when viewing parameters
- Fixed too many Iris Steps / not following proper convention
- General Stability Update

### v1.1.3

- Added Camera ID Selection Feedback
- Added Dynamic Variables to access ATEM values such as White Balance, Tint, ISO, Iris, Pan / Tilt Speed, ...
- Added Preset Transition Speed Command

### v1.1.2

- Hotfix on a bug that caused crash at boot

### v1.1.1

- Added TCP support for Middle Control 2.2 and above (better performance)
- Fixed the Status saying "Connecting..." before a key is pressed (Middle Control 2.2 and above)
- Added Focus Peaking Command

### v1.0.2

- Added support for DJI Active Track remote control
- Improved config page clarity

### v1.0.1

- Removed TCP calls and optimized variables.

### v1.0.0

- Initial public release (after a lot of local field testing and developments )
