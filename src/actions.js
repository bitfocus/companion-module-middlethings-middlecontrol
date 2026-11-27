import {
	selectCamera,
	preset as buildPreset,
	presetTransition,
	setSpeed,
	absGimbal,
	withCamera,
	stopPreset,
	automation,
	focusStep,
	presetEase,
	ndFilter,
	atemLink,
	ccuSet,
	recallMask,
} from './commands.js'

// The six settings a preset recall can apply — same list as the tick boxes on the app's Presets page.
// Used by the Recall/Save Preset action when "Settings to recall" is Custom (and by upgrades.js to
// fill them in on actions saved by older versions).
export const RECALL_SETTINGS = [
	{ key: 'pt', id: 'id_recall_pt', label: 'Pan / Tilt' },
	{ key: 'zoom', id: 'id_recall_zoom', label: 'Zoom' },
	{ key: 'focus', id: 'id_recall_focus', label: 'Focus' },
	{ key: 'iris', id: 'id_recall_iris', label: 'Iris' },
	{ key: 'iso', id: 'id_recall_iso', label: 'ISO / Gain' },
	{ key: 'wb', id: 'id_recall_wb', label: 'White Balance' },
]

export const CHOICES_END = [
	{ id: '', label: 'None' },
	{ id: '\n', label: 'LF - \\n (Common UNIX/Mac)' },
	{ id: '\r\n', label: 'CRLF - \\r\\n (Common Windows)' },
	{ id: '\r', label: 'CR - \\r (Old MacOS)' },
	{ id: '\x00', label: 'NULL - \\x00 (Can happen)' },
	{ id: '\n\r', label: 'LFCR - \\n\\r (Just stupid)' },
]

export const CHOICES_CAMERACOMMAND = [
	{ id: 'AUTOFOCUS', label: 'Auto Focus' },
	{ id: 'AUTOIRIS', label: 'Auto Iris' },
	{ id: 'AUTOWB', label: 'Auto White Balance' },
	{ id: 'AUTOGAIN', label: 'Auto Gain' },
	{ id: 'AUTOSHUTTER', label: 'Auto Shutter' },
	{ id: 'COLORBARS', label: 'Show Color Bars' },
	{ id: 'ZEBRA', label: 'Toggle Zebra' },
	{ id: 'FALSECOLORS', label: 'Toggle False Colors' },
	{ id: 'FOCUSPEAKING', label: 'Toggle Focus Peaking' },
	{ id: 'STATUSVIEW', label: 'Toggle Status View / Info Display' },
	{ id: 'REC_START', label: 'Start Recording' },
	{ id: 'REC_STOP', label: 'Stop Recording' },
	{ id: 'REC_START_ALL', label: 'Start Recording on all cameras' },
	{ id: 'REC_STOP_ALL', label: 'Stop Recording on all cameras' },
	// Focus (Middle Control 4.0.4+): the plain in/out actions behave like the app's own focus button —
	// one press = one fine step, repeated presses ramp up. For an exact step size use the
	// "Focus by a Fixed Step" action; for press-and-hold put FOCUS_IN / FOCUS_OUT on Press and
	// FOCUS_IDLE on Release (presets in the "Focus (buttons)" category do exactly that).
	{ id: 'FOCUS+', label: 'Focus in (fine step, ramps when repeated)' },
	{ id: 'FOCUS-', label: 'Focus out (fine step, ramps when repeated)' },
	{ id: 'FOCUS_IN', label: 'Focus in — hold (on Press; add "Focus stop" on Release)' },
	{ id: 'FOCUS_OUT', label: 'Focus out — hold (on Press; add "Focus stop" on Release)' },
	{ id: 'FOCUS_IDLE', label: 'Focus stop (Release of a Focus in / out hold)' },
	{ id: 'LIVEVIEW_OPEN', label: 'Open the Live View window (selected camera)' },
	{ id: 'LIVEVIEW_CLOSE', label: 'Close the Live View window' },
	{ id: 'MULTIVIEW_OPEN', label: 'Open the Multi View window (Middle Control Pro)' },
	{ id: 'MULTIVIEW_CLOSE', label: 'Close the Multi View window' },
	{ id: 'IRIS+', label: 'Iris increase' },
	{ id: 'IRIS-', label: 'Iris decrease' },
	{ id: 'WB+', label: 'White Balance increase' },
	{ id: 'WB-', label: 'White Balance decrease' },
	{ id: 'TINT+', label: 'Tint increase' },
	{ id: 'TINT-', label: 'Tint decrease' },
	{ id: 'ISO+', label: 'ISO increase' },
	{ id: 'ISO-', label: 'ISO decrease' },
	{ id: 'SHUTTER+', label: 'Shutter increase' },
	{ id: 'SHUTTER-', label: 'Shutter decrease' },
	{ id: 'CONT+', label: 'Contrast increase' },
	{ id: 'CONT-', label: 'Contrast decrease' },
	{ id: 'SAT+', label: 'Saturation increase' },
	{ id: 'SAT-', label: 'Saturation decrease' },
	{ id: 'BLEV+', label: 'Black Level (Pedestal) increase' },
	{ id: 'BLEV-', label: 'Black Level (Pedestal) decrease' },
	{ id: 'MLEV+', label: 'Mid Level increase' },
	{ id: 'MLEV-', label: 'Mid Level decrease' },
	{ id: 'WLEV+', label: 'White Level increase' },
	{ id: 'WLEV-', label: 'White Level decrease' },
	{ id: 'ND+', label: 'ND Filter increase' },
	{ id: 'ND-', label: 'ND Filter decrease' },
	{ id: 'HUE+', label: 'Hue +5° (Middle Control 4.1+)' },
	{ id: 'HUE-', label: 'Hue -5° (Middle Control 4.1+)' },
	{ id: 'SHARP+', label: 'Sharpness increase (Middle Control 4.1+)' },
	{ id: 'SHARP-', label: 'Sharpness decrease (Middle Control 4.1+)' },
	{ id: 'RESETCCU', label: 'Reset the Color Correction (CCU)' },

	// --- Additional Sony Commands ---

	{ id: 'CUSTOM_C1', label: 'Sony Custom Button C1' },
	{ id: 'CUSTOM_C2', label: 'Sony Custom Button C2' },
	{ id: 'CUSTOM_C3', label: 'Sony Custom Button C3' },
	{ id: 'CUSTOM_C4', label: 'Sony Custom Button C4' },
	{ id: 'CUSTOM_C5', label: 'Sony Custom Button C5' },
	{ id: 'CUSTOM_C6', label: 'Sony Custom Button C6' },

	// Menu Navigation
	{ id: 'BTN_LEFT', label: 'Menu Left' },
	{ id: 'BTN_RIGHT', label: 'Menu Right' },
	{ id: 'BTN_UP', label: 'Menu Up' },
	{ id: 'BTN_DOWN', label: 'Menu Down' },
	{ id: 'BTN_OK', label: 'Menu OK / Enter' },
	{ id: 'BTN_MENU', label: 'Menu Toggle Button' },

	// Joystick / MultiSelector
	{ id: 'MULTISEL_LEFT', label: 'Sony MultiSelector Left' },
	{ id: 'MULTISEL_RIGHT', label: 'Sony MultiSelector Right' },
	{ id: 'MULTISEL_UP', label: 'Sony MultiSelector Up' },
	{ id: 'MULTISEL_DOWN', label: 'Sony MultiSelector Down' },
	{ id: 'MULTISEL_PRESS', label: 'Sony MultiSelector Press' },

	// Digital Zoom
	{ id: 'DIGITAL_ZOOM', label: 'Digital Zoom Toggle' },
]

export const CHOICES_GIMBALCOMMAND = [
	{ id: 'PAN_L', label: 'Pan Left' },
	{ id: 'PAN_R', label: 'Pan Right' },
	{ id: 'PAN_IDLE', label: 'Pan Idle (Required on release)' },
	{ id: 'TILT_U', label: 'Tilt Up' },
	{ id: 'TILT_D', label: 'Tilt Down' },
	{ id: 'TILT_IDLE', label: 'Tilt Idle (Required on release)' },
	{ id: 'ROLL_L', label: 'Roll Left' },
	{ id: 'ROLL_R', label: 'Roll Right' },
	{ id: 'ROLL_IDLE', label: 'Roll Idle (Required on release)' },
	{ id: 'ZOOM+', label: 'Zoom In' },
	{ id: 'ZOOM-', label: 'Zoom Out' },
	{ id: 'Z0', label: 'Zoom Idle (Required on release)' },
	{ id: 'SLIDER+', label: 'Slider Move Right' },
	{ id: 'SLIDER-', label: 'Slider Move Left' },
	{ id: 'S0', label: 'Slider Idle (Required on release)' },
	{ id: 'ZSPEED+', label: 'Zoom Speed Increase' },
	{ id: 'ZSPEED-', label: 'Zoom Speed Decrease' },
	{ id: 'SPEED+', label: 'Pan/Tilt Speed Increase' },
	{ id: 'SPEED-', label: 'Pan/Tilt Speed Decrease' },
	{ id: 'SLIDERSPEED+', label: 'Slider Speed Increase' },
	{ id: 'SLIDERSPEED-', label: 'Slider Speed Decrease' },
	{ id: 'ACTIVETRACK', label: 'Active Track Enable/Disable' },
	{ id: 'GIMBALAUTOCALIB', label: 'Start a Gimbal Auto-Calibration (AutoTune)' },
	{ id: 'MOTORAUTOCALIB', label: 'Start a Zoom Motor Auto-Calibration' },
	{ id: 'RECENTER', label: 'Recenter Gimbal' },
	{ id: 'GIMBALSLEEP', label: 'Turn Gimbal Off (Sleep)' },
	{ id: 'GIMBALWAKE', label: 'Turn Gimbal On (Wake)' },

	// --- Additional Sony Commands ---

	{ id: 'CUSTOM_C1', label: 'Custom Button C1' },
	{ id: 'CUSTOM_C2', label: 'Custom Button C2' },
	{ id: 'CUSTOM_C3', label: 'Custom Button C3' },
	{ id: 'CUSTOM_C4', label: 'Custom Button C4' },
	{ id: 'CUSTOM_C5', label: 'Custom Button C5' },
	{ id: 'CUSTOM_C6', label: 'Custom Button C6' },

	// Menu Navigation
	{ id: 'BTN_LEFT', label: 'Menu Left' },
	{ id: 'BTN_RIGHT', label: 'Menu Right' },
	{ id: 'BTN_UP', label: 'Menu Up' },
	{ id: 'BTN_DOWN', label: 'Menu Down' },
	{ id: 'BTN_OK', label: 'Menu OK / Enter' },
	{ id: 'BTN_MENU', label: 'Menu Button' },

	// Joystick / MultiSelector
	{ id: 'MULTISEL_LEFT', label: 'MultiSelector Left' },
	{ id: 'MULTISEL_RIGHT', label: 'MultiSelector Right' },
	{ id: 'MULTISEL_UP', label: 'MultiSelector Up' },
	{ id: 'MULTISEL_DOWN', label: 'MultiSelector Down' },
	{ id: 'MULTISEL_PRESS', label: 'MultiSelector Press' },

	// Digital Zoom
	{ id: 'DIGITAL_ZOOM+', label: 'Digital Zoom In' },
	{ id: 'DIGITAL_ZOOM-', label: 'Digital Zoom Out' },
]

export function getActionDefinitions(self) {
	return {
		selectcameraID: {
			name: 'Select Camera ID',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set the camera number you want to control :',
					width: 6,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_selectcameraID',
					label: 'Camera ID :',
					tooltip: 'Set the camera number you want to control (1 to 99)',
					/*default: '1',
                min: 1,
                max: 100,*/
					width: 6,
				},
			],
			callback: async (event) => {
				const value = unescape(await self.parseVariablesInString(event.options.id_selectcameraID))
				const cmd = selectCamera(value)
				if (cmd === null) {
					self.log('warn', 'Select Camera ID: not a number: ' + value)
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sends a camera command
		sendcameracommand: {
			name: 'Send Camera Action',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Select the camera action you want to trigger :',
					width: 6,
				},
				{
					type: 'dropdown',
					id: 'id_sendcameracommand',
					label: 'Action :',
					tooltip: 'Select the camera action you want to trigger :',
					default: 'AUTOFOCUS',
					choices: CHOICES_CAMERACOMMAND,
				},

				// NEW: optional camera number
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendcameracommand_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, the command goes to that camera number no matter which camera is currently selected in Middle Control or Companion. If left empty, the command is sent to the currently selected (active) camera.',
					default: '',
					width: 6,
				},
			],
			callback: async (event) => {
				const baseCmd = unescape(await self.parseVariablesInString(event.options.id_sendcameracommand))

				// Optional camera target -> "@C<digits>" (applied consistently via commands.js)
				const camRaw = unescape(
					await self.parseVariablesInString(event.options.id_sendcameracommand_camera ?? ''),
				).trim()

				const cmd = withCamera(baseCmd, camRaw)

				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sends a gimbal command
		sendgimbalcommand: {
			name: 'Send Gimbal Action',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Select the gimbal action you want to trigger :',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Note : after a Pan, Tilt, Roll or Zoom Press action, you MUST also add a Short Release action with an Idle command, which will stop the movement. For instance, a Pan Left key down action should be followed by a Pan Idle key up action',
					width: 12,
				},
				{
					type: 'dropdown',
					id: 'id_sendgimbalcommand',
					label: 'Action :',
					tooltip: 'Select the gimbal action you want to trigger',
					default: 'PAN_L',
					choices: CHOICES_GIMBALCOMMAND,
				},

				// NEW: optional camera number (numeric only)
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendgimbalcommand_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, the command goes to that camera number no matter which camera is currently selected in Middle Control or Companion. If left empty, the command is sent to the currently selected (active) camera.',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const baseCmd = unescape(await self.parseVariablesInString(event.options.id_sendgimbalcommand))

				const camNum = unescape(
					await self.parseVariablesInString(event.options.id_sendgimbalcommand_camera ?? ''),
				).trim()

				const cmd = withCamera(baseCmd, camNum)

				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sends a Preset control command through the APC / APC-R

		preset: {
			name: 'Recall/Save Preset',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Select the Preset you want to save or recall. If you want to recall preset number 5.8, set Camera ID to 5, preset number to 8 and select Recall. ',
					width: 6,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_presetcameraID',
					label: 'Camera ID :',
					default: '1',
					min: 1,
					max: 100,
					width: 6,
					/*regex: self.REGEX_SIGNED_NUMBER*/
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_presetnumber',
					label: 'Preset Number :',
					default: '1',
					min: 1,
					max: 99,
					width: 6,
				},
				{
					type: 'dropdown',
					id: 'id_presetmode',
					label: 'Recall or Save Preset ? :',
					default: 'RECALL',
					choices: [
						{ id: 'RECALL', label: 'Recall' },
						{ id: 'SAVE', label: 'Save' },
					],
				},
				// Which settings the recall applies. "Same as Middle Control" = the tick boxes of the app's Presets
				// page (every version). "Custom" shows the six boxes below for this button only — Middle Control
				// 4.1 or later; older versions ignore the choice and recall as usual. Companion can't grey fields
				// out, so the boxes are hidden instead until Custom is picked.
				// NOTE: isVisible runs in an isolated scope on the client — only its argument and literals.
				{
					type: 'dropdown',
					id: 'id_presetrecall',
					label: 'Settings to recall',
					default: 'app',
					choices: [
						{ id: 'app', label: 'Same as Middle Control' },
						{ id: 'custom', label: 'Custom' },
					],
					tooltip:
						'Same as Middle Control follows the tick boxes of the Presets page. Custom lets this button pick its own settings (Middle Control 4.1 or later; older versions recall as usual).',
					isVisible: (opts) => opts.id_presetmode === 'RECALL',
				},
				...RECALL_SETTINGS.map((s) => ({
					type: 'checkbox',
					id: s.id,
					label: s.label,
					default: true,
					width: 4,
					isVisible: (opts) => opts.id_presetmode === 'RECALL' && opts.id_presetrecall === 'custom',
				})),
			],
			callback: async (event) => {
				const PresetCamID = unescape(await self.parseVariablesInString(event.options.id_presetcameraID))
				const PresetNumber = unescape(await self.parseVariablesInString(event.options.id_presetnumber))

				const cmd = buildPreset(event.options.id_presetmode, PresetNumber, PresetCamID)
				if (cmd === null) {
					self.log(
						'warn',
						'Preset: camera/preset number must be numeric (got ' + PresetNumber + ' / ' + PresetCamID + ')',
					)
					return
				}

				// Custom recall: tell the app which settings THIS recall applies, right before the recall itself
				// (MASK:… is consumed by the next PRESET on this connection).
				if (event.options.id_presetmode === 'RECALL' && event.options.id_presetrecall === 'custom') {
					const flags = {}
					for (const s of RECALL_SETTINGS) flags[s.key] = !!event.options[s.id]
					const mask = recallMask(flags)
					if (mask === null) {
						self.log('warn', 'Preset: Custom recall with no setting ticked — nothing to recall, not sent')
						return
					}
					self.log('debug', '>> ' + mask)
					self.send(mask)
				}

				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Focus by an exact step — FOCUS+<size> / FOCUS-<size> (Middle Control 4.0.4 or later).
		focus_step: {
			name: 'Focus by a Fixed Step',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Moves the focus by an exact fraction of the lens travel, without the ramp of the plain Focus in / out actions. 0.002 is about the finest step of the app, 0.01 is the step the plain actions used before Middle Control 4.0.4.',
					width: 6,
				},
				{
					type: 'dropdown',
					id: 'id_focusstep_dir',
					label: 'Direction',
					default: 'in',
					choices: [
						{ id: 'in', label: 'Focus in (+)' },
						{ id: 'out', label: 'Focus out (−)' },
					],
				},
				{
					type: 'textinput',
					id: 'id_focusstep_size',
					label: 'Step (fraction of the lens travel, 0.0001 – 1)',
					default: '0.002',
					useVariables: true,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_focusstep_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, the step goes to that camera number whatever the current selection. Empty = the selected camera.',
					default: '',
					width: 6,
				},
			],
			callback: async (event) => {
				const size = unescape(await self.parseVariablesInString(event.options.id_focusstep_size ?? ''))
				const camRaw = unescape(await self.parseVariablesInString(event.options.id_focusstep_camera ?? '')).trim()
				const cmd = focusStep(event.options.id_focusstep_dir, size, camRaw)
				if (cmd === null) {
					self.log('warn', 'Focus by a Fixed Step: the step must be a positive number (e.g. 0.002) — nothing sent')
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Preset transition easing — PRES_E<0..100> (APC-R firmware 2.0 or later), one value for all
		// cameras like the transition duration.
		preset_ease: {
			name: 'Set Preset Transition Easing',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Easing of the preset transitions: 0 = linear, 100 = maximum ease-in / ease-out. One value for all cameras, like the transition duration (APC-R firmware 2.0 or later).',
					width: 6,
				},
				{
					type: 'textinput',
					id: 'id_presetease',
					label: 'Easing (0 – 100)',
					default: '50',
					useVariables: true,
				},
			],
			callback: async (event) => {
				const v = unescape(await self.parseVariablesInString(event.options.id_presetease ?? ''))
				const cmd = presetEase(v)
				if (cmd === null) {
					self.log('warn', 'Preset Transition Easing: the value must be a number between 0 and 100 — nothing sent')
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// ND filter — ND<denominator> / NDCLEAR. The feedback frame reports the current filter as `aND`
		// (variable aND_var, feedback "ND filter status").
		nd_set: {
			name: 'Set ND Filter',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Sets the ND filter of a camera: clear, one of the standard densities, or a custom denominator (Sony variable ND, 2 – 4096). Use the Camera Action "ND increase / decrease" to step instead.',
					width: 6,
				},
				{
					type: 'dropdown',
					id: 'id_nd_choice',
					label: 'ND filter',
					default: 'CLEAR',
					choices: [
						{ id: 'CLEAR', label: 'Clear (no ND)' },
						{ id: '4', label: '1/4' },
						{ id: '16', label: '1/16' },
						{ id: '64', label: '1/64' },
						{ id: '256', label: '1/256' },
						{ id: '1024', label: '1/1024' },
						{ id: 'custom', label: 'Custom denominator…' },
					],
				},
				{
					type: 'textinput',
					id: 'id_nd_custom',
					label: 'Custom denominator (e.g. 128 for 1/128)',
					default: '',
					useVariables: true,
					isVisible: (options) => options.id_nd_choice === 'custom',
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_nd_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, the ND goes to that camera number whatever the current selection. Empty = the selected camera.',
					default: '',
					width: 6,
				},
			],
			callback: async (event) => {
				const custom = unescape(await self.parseVariablesInString(event.options.id_nd_custom ?? ''))
				const camRaw = unescape(await self.parseVariablesInString(event.options.id_nd_camera ?? '')).trim()
				const cmd = ndFilter(event.options.id_nd_choice, custom, camRaw)
				if (cmd === null) {
					self.log('warn', 'Set ND Filter: the custom denominator must be a whole number (e.g. 128) — nothing sent')
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// ATEM Link Off / On (Middle Control 4.1+) and Lock (5.0+); the app refuses On and Lock without a Pro licence.
		atem_link: {
			name: 'ATEM Link Off / On / Lock',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						"Sets ATEM Link in Middle Control, like the Camera page. Off: the ATEM does not control the cameras. On: the ATEM controls the cameras and changes made in Middle Control go to the ATEM (before Middle Control 5.0, On also re-applies the ATEM's values every 5 seconds). Lock: like On, and the ATEM's values are applied to every camera now, then every 5 seconds. Needs Middle Control 4.1 or later, and 5.0 or later for Lock; On and Lock need a Pro licence.",
					width: 12,
				},
				{
					type: 'dropdown',
					id: 'id_atemlink',
					label: 'ATEM Link',
					default: 'on',
					choices: [
						{ id: 'off', label: 'Off' },
						{ id: 'on', label: 'On' },
						{ id: 'lock', label: 'Lock (Middle Control 5.0+)' },
					],
				},
			],
			callback: async (event) => {
				const cmd = atemLink(event.options.id_atemlink)
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Absolute hue / luma mix (Middle Control 4.1+).
		ccu_set: {
			name: 'Set CCU Value (Hue / Luma Mix)',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Sets Hue (-180 to 180°) or Luma Mix (0 to 100%) to an exact value. Needs Middle Control 4.1 or later. Leave Camera ID empty for the selected camera.',
					width: 12,
				},
				{
					type: 'dropdown',
					id: 'id_ccu_param',
					label: 'Setting',
					default: 'hue',
					choices: [
						{ id: 'hue', label: 'Hue (-180 to 180°)' },
						{ id: 'lumamix', label: 'Luma Mix (0 to 100%)' },
					],
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_ccu_value',
					label: 'Value',
					default: '0',
					width: 6,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_ccu_camera',
					label: 'Camera ID (optional):',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const value = unescape(await self.parseVariablesInString(event.options.id_ccu_value ?? '')).trim()
				const camRaw = unescape(await self.parseVariablesInString(event.options.id_ccu_camera ?? '')).trim()
				const cmd = ccuSet(event.options.id_ccu_param, value, camRaw)
				if (cmd === null) {
					self.log('warn', 'Set CCU Value: the value must be a number — nothing sent')
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		preset_transition: {
			name: 'Set Preset Transition Duration',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set the duration of the transition to the next preset which will be recalled',
					width: 6,
				},

				{
					type: 'textinput',
					useVariables: true,
					id: 'id_settransitionduration',
					label: 'Duration (in s)',
					/*min: 0,
                max: 120,*/
					default: 1,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_settransition_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'Middle Control 4.1 or later: apply to that camera number. Leave empty for the selected camera (and for older versions of Middle Control).',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const dur = unescape(await self.parseVariablesInString(event.options.id_settransitionduration))
				const camRaw = unescape(await self.parseVariablesInString(event.options.id_settransition_camera ?? '')).trim()
				const cmd = presetTransition(dur, camRaw)
				if (cmd === null) {
					self.log('warn', 'Preset Transition: duration must be a number: ' + dur)
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that stops the running preset (matches the app's Stop button)

		stoppreset: {
			name: 'Stop Running Preset',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Stops the running preset. With Camera ID empty this matches the Stop button in Middle Control: it stops the currently active camera, or every camera when the app is in All-Cameras mode. Set a Camera ID to stop the preset on that specific camera instead.',
					width: 12,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_stoppreset_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, stops the preset on that camera number regardless of the active selection. If left empty, stops the current camera (or all cameras in All-Cameras mode).',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const camNum = unescape(await self.parseVariablesInString(event.options.id_stoppreset_camera ?? '')).trim()
				const cmd = stopPreset(camNum)
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that controls an Automation. Pick the type, then the per-type action;
		// the relevant options appear via isVisible. NOTE: isVisible runs in an isolated
		// scope on the client — each function must reference only its `o` argument and
		// inline literals (no outside variables).
		automation: {
			name: 'Automations',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Control an Automation. Pick the type, then the action — the relevant options appear below. Leave Camera ID empty to target the currently selected camera.',
					width: 12,
				},
				{
					type: 'dropdown',
					id: 'auto_type',
					label: 'Automation',
					default: 'shake',
					choices: [
						{ id: 'shake', label: 'Camera Shake' },
						{ id: 'zloop', label: 'Zoom Loop' },
						{ id: 'presetseq', label: 'Presets Sequence' },
					],
				},
				{
					type: 'dropdown',
					id: 'op_shake',
					label: 'Action',
					default: 'start',
					choices: [
						{ id: 'start', label: 'Start' },
						{ id: 'stop', label: 'Stop' },
						{ id: 'speed', label: 'Set Speed (1–100)' },
						{ id: 'ampl', label: 'Set Amplitude (1–100)' },
					],
					isVisible: (o) => o.auto_type === 'shake',
				},
				{
					type: 'dropdown',
					id: 'op_zloop',
					label: 'Action',
					default: 'start',
					choices: [
						{ id: 'start', label: 'Start' },
						{ id: 'stop', label: 'Stop' },
						{ id: 'speed', label: 'Set Speed (1–100)' },
						{ id: 'rest', label: 'Set Rest Duration (0.1–15 s)' },
						{ id: 'dur', label: 'Set Zoom Duration (0.1–60 s)' },
					],
					isVisible: (o) => o.auto_type === 'zloop',
				},
				{
					type: 'dropdown',
					id: 'op_presetseq',
					label: 'Action',
					default: 'start',
					choices: [
						{ id: 'start', label: 'Start' },
						{ id: 'stop', label: 'Stop' },
						{ id: 'rest', label: 'Set Rest Duration (0.1–15 s)' },
						{ id: 'speed', label: 'Set Transition Speed (0.1–15 s)' },
						{ id: 'bank', label: 'Set Active Bank (1–7)' },
					],
					isVisible: (o) => o.auto_type === 'presetseq',
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'auto_value',
					label: 'Value',
					tooltip: 'Numeric value for the selected "Set …" action (see its range above). Durations are in seconds.',
					default: '',
					width: 6,
					isVisible: (o) =>
						(o.auto_type === 'shake' && (o.op_shake === 'speed' || o.op_shake === 'ampl')) ||
						(o.auto_type === 'zloop' && (o.op_zloop === 'speed' || o.op_zloop === 'rest' || o.op_zloop === 'dur')) ||
						(o.auto_type === 'presetseq' &&
							(o.op_presetseq === 'rest' || o.op_presetseq === 'speed' || o.op_presetseq === 'bank')),
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'auto_camera',
					label: 'Camera ID (optional):',
					tooltip: 'If set, targets that camera number. If empty, the currently selected camera.',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const type = event.options.auto_type
				const op =
					type === 'shake'
						? event.options.op_shake
						: type === 'zloop'
							? event.options.op_zloop
							: type === 'presetseq'
								? event.options.op_presetseq
								: undefined
				const value = unescape(await self.parseVariablesInString(event.options.auto_value ?? '')).trim()
				const camNum = unescape(await self.parseVariablesInString(event.options.auto_camera ?? '')).trim()
				const cmd = automation(type, op, value, camNum)
				if (cmd === null) {
					self.log('warn', 'Automation: invalid selection or missing value (' + type + ' / ' + op + ')')
					return
				}
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sets a custom pan/tilt/zoom speed

		setspeed: {
			name: 'Set Pan/Tilt/Zoom Speed',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set the Pan/Tilt Speed or Zoom Speed Value',
					width: 6,
				},
				{
					type: 'dropdown',
					id: 'id_setspeedmode',
					label: 'Select the setting you want to adjust :',
					default: 'PanTilt',
					choices: [
						{ id: 'PanTilt', label: 'Pan/Tilt Speed' },
						{ id: 'Zoom', label: 'Zoom Speed' },
					],
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_setspeed',
					label:
						'Value (0 to 100 — tenths allowed below 10 for Pan/Tilt, e.g. 2.5; Zoom speed is rounded to a whole number)',
					default: 100,
					regex: '^(100|[0-9]{1,2}([.][0-9])?)$',
					regexMessage: 'Enter a number from 0 to 100 (one decimal allowed below 10)',
				},

				// NEW: optional camera number (numeric only)
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_setspeed_camera',
					label: 'Camera ID (optional):',
					tooltip:
						'If set, the command goes to that camera number no matter which camera is currently selected in Middle Control or Companion. If left empty, the command is sent to the currently selected (active) camera.',
					default: '',
					width: 6,
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: async (event) => {
				const value = unescape(await self.parseVariablesInString(event.options.id_setspeed))
				const camNum = unescape(await self.parseVariablesInString(event.options.id_setspeed_camera ?? '')).trim()

				const cmd = setSpeed(event.options.id_setspeedmode, value, camNum)
				if (cmd === null) {
					self.log('warn', 'Set Speed: value must be a number (0-100): ' + value)
					return
				}

				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sets a custom pan/tilt/roll/zoom speed value or absolute value

		sendabs: {
			name: 'Send a Custom Gimbal PTZ Absolute Value',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Set a custom absolute PTZ value for the Pan, Tilt, Roll & Zoom of your Gimbal. Leave the fields that you do not want to touch empty. ',
					width: 6,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabspan',
					label: 'Pan Value (-2048 to 2048)',
					/* min: -2048,
                max: 2048,
                range: true,*/
					default: 0,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabstilt',
					label: 'Tilt Value (-2048 to 2048)',
					/*min: -2048,
                max: 2048,
                range: true,*/
					default: 0,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabsroll',
					label: 'Roll Value (-2048 to 2048)',
					/*min: -2048,
                max: 2048,
                range: true,*/
					default: 0,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabszoom',
					label: 'Zoom Value (0 to 4096)',
					/*min: -2048,
                max: 2048,
                range: true,*/
					default: 0,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabsduration',
					label: 'Transition duration (s)',
					/*min: 0,
                max: 120,*/
					default: 1,
				},
			],
			callback: async (event) => {
				const cmd = absGimbal({
					pan: unescape(await self.parseVariablesInString(event.options.id_sendabspan)),
					tilt: unescape(await self.parseVariablesInString(event.options.id_sendabstilt)),
					roll: unescape(await self.parseVariablesInString(event.options.id_sendabsroll)),
					zoom: unescape(await self.parseVariablesInString(event.options.id_sendabszoom)),
					duration: unescape(await self.parseVariablesInString(event.options.id_sendabsduration)),
				})
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},

		// Action that sets a custom camera absolute value

		sendabscameracommand: {
			name: 'Send a Custom Command (SDK)',
			options: [
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Sets a specific camera or gimbal value instead of +/- adjustments. For instance, set the ISO to +32db (aISO32) or the White Balance to 5750K (aWB5750)',
					width: 6,
				},
				{
					type: 'textinput',
					useVariables: true,
					id: 'id_sendabscameracommand',
					label: 'Command & Value',
					default: 'aISO32',
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set Iris : aIxx (xx from 1.2 to 22) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set ISO : aISOxx (xx from -12 to 36) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set White Balance : aWBxx (xx from 2500 to 10000) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set Tint : aTINTxx (xx from -50 to 50) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set Hue : aHUExx (xx from -180 to 180, Middle Control 4.1+) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set Luma Mix : aLUMAMIXxx (xx from 0 to 100, Middle Control 4.1+) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label:
						'Recall only some settings : MASK:ISO,WB sent just before PRESET5C1 (PT, ZOOM, FOCUS, IRIS, ISO, WB — Middle Control 4.1+) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					// The app parses `aF` + number: `aFOCUS0.5` was rejected as non-numeric (3.4.0 help text).
					label: 'Set Focus : aFxx (xx from 0.0 to 1.0, e.g. aF0.5) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set Shutter : aSHUTxx (xx = denominator, e.g. aSHUT50 for 1/50) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'Set ND : NDxx (xx = denominator, e.g. ND64 — NDCLEAR to clear; Sony variable ND) ',
					width: 6,
				},
				{
					type: 'static-text',
					id: 'Textlabel',
					label: 'For the complete list of values please check out https://www.middlethings.co/api  ',
					width: 6,
				},
			],
			callback: async (event) => {
				const cmd = unescape(await self.parseVariablesInString(event.options.id_sendabscameracommand))
				self.log('debug', '>> ' + cmd)
				self.send(cmd)
			},
		},
	}
}
