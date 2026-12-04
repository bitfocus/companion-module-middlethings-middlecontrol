import { combineRgb } from '@companion-module/base'

export function getFeedbackDefinitions(self) {
	// Optional per-camera targeting. Empty → the camera currently selected in Middle Control
	// (self.MIDDLE, every app version). A camera number → that camera's last frame, which only
	// exists when "Monitor all cameras" is on (Middle Control 4.1+); otherwise it reads as "off".
	const stateFor = (feedback) => {
		const raw = String(feedback.options?.camera_id ?? '').trim()
		if (raw === '') return self.MIDDLE || {}
		return (self.camState && self.camState[String(parseInt(raw, 10))]) || {}
	}
	const CAMERA_OPT = {
		type: 'textinput',
		label: 'Camera ID (optional)',
		id: 'camera_id',
		default: '',
		regex: '^[0-9]*$',
		regexMessage: 'Only numbers are allowed',
		tooltip:
			'Leave empty for the camera selected in Middle Control. Enter a camera number to watch that camera instead (needs "Monitor all cameras" in the connection settings and Middle Control 4.1 or later).',
	}

	//var CAMCHECK=parseInt(this.CAM)
	//this.log('debug',"CAM CALLBACK =" + CAMCHECK )

	return {
		CurrentCameraID: {
			type: 'boolean', // Feedbacks can either a simple boolean, or can be an 'advanced' style change (until recently, all feedbacks were 'advanced')
			name: 'Camera Selected',
			description: 'If this Camera number is currently selected in Middle Control, change the Companion button style',
			defaultStyle: {
				// The default style change for a boolean feedback
				// The user will be able to customise these values as well as the fields that will be changed
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(8, 170, 250),
			},
			// options is how the user can choose the condition the feedback activates for
			options: [
				{
					type: 'number',
					label: 'Camera ID',
					id: 'camera_id',
					default: 1,
				},
			],
			callback: function (feedback) {
				// This callback will bse called whenever companion wants to check if this feedback is 'active' and should affect the button style

				const value = unescape(feedback.options.camera_id)
				if (self.MIDDLE.CAM == value) {
					return true
				} else {
					return false
				}
			},
		},

		RecordingStatus: {
			type: 'boolean',
			name: 'Recording status',
			description: 'Change style when the current camera is recording / not recording',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(255, 0, 0), // red when recording
			},
			options: [
				{
					type: 'dropdown',
					label: 'Status',
					id: 'status',
					default: 'on',
					choices: [
						{ id: 'on', label: 'Recording' },
						{ id: 'off', label: 'Not recording' },
					],
				},
				{
					// Optional override camera ID.
					// If empty → feedback applies to the currently selected camera.
					// If set  → feedback applies to that specific camera ID,
					//            regardless of which camera is currently active.
					type: 'textinput',
					label: 'Camera ID (optional)',
					id: 'camera_id',
					default: '',
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
			],
			callback: function (feedback) {
				const desired = feedback.options.status // 'on' or 'off'
				const camRaw = String(feedback.options.camera_id ?? '').trim()

				// ------------------------------------------------------------
				// CASE 1: Camera ID override is provided
				// ------------------------------------------------------------
				// In this case:
				// - Ignore REC / REC<n> from the frame
				// - Use REC_LIST, which may contain multiple active cameras
				//   (example: REC_LIST[4,7,8])
				// ------------------------------------------------------------
				if (camRaw !== '') {
					const camId = Number(camRaw)
					const recList = self.MIDDLE.REC_LIST

					let isRecording = false

					// REC_LIST can be stored in different formats depending on the parser.
					// Handle the most common cases defensively.

					if (Array.isArray(recList)) {
						// Example: [4,7,8] or ["4","7","8"]
						isRecording = recList.map((v) => Number(v)).includes(camId)
					} else if (typeof recList === 'string') {
						// Example: "4,7,8"
						isRecording = recList
							.split(',')
							.map((s) => Number(s.trim()))
							.filter((n) => !Number.isNaN(n))
							.includes(camId)
					} else if (recList && typeof recList === 'object') {
						// Example:
						// { "4": true, "7": true }
						// { 4: "1", 7: "1" }
						const value = recList[camRaw] ?? recList[camId]

						if (typeof value === 'boolean') {
							isRecording = value
						} else if (typeof value === 'string') {
							isRecording = value === '1' || value.toLowerCase() === 'true'
						} else if (typeof value === 'number') {
							isRecording = value === 1
						}
					}

					// Apply user-selected condition (Recording / Not recording)
					return desired === 'on' ? isRecording : !isRecording
				}

				// ------------------------------------------------------------
				// CASE 2: No Camera ID override
				// ------------------------------------------------------------
				// Default behavior:
				// - Use REC, which represents the currently selected / active camera
				// ------------------------------------------------------------
				const rec = self.MIDDLE.REC // "0" or "1"
				if (rec === undefined) return false

				const isRecording = rec === '1'
				return desired === 'on' ? isRecording : !isRecording
			},
		},

		CameraConnectionStatus: {
			type: 'boolean',
			name: 'Camera Connection Status',
			description:
				'Change style when the specified camera is connected (based on CAM_CON_LIST). If Camera ID is empty, uses the currently selected camera (CAM).',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 200, 0),
			},
			options: [
				{
					// Optional. If empty -> use currently selected camera (self.MIDDLE.CAM)
					type: 'textinput',
					label: 'Camera ID (optional)',
					id: 'camera_id',
					default: '',
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
				{
					type: 'dropdown',
					label: 'Status',
					id: 'status',
					default: 'on',
					choices: [
						{ id: 'on', label: 'Connected' },
						{ id: 'off', label: 'Disconnected' },
					],
				},
			],
			callback: function (feedback) {
				const desired = feedback.options.status // 'on' or 'off'
				const list = self.MIDDLE.CAM_CON_LIST ?? []

				// Determine which camera ID to test:
				// - If user entered one, use it
				// - Otherwise use currently selected camera from the frame: CAM1, CAM2, ...
				const raw = String(feedback.options.camera_id ?? '').trim()
				const camIdToCheck = raw !== '' ? Number(raw) : Number(self.MIDDLE.CAM)

				if (!Array.isArray(list) || Number.isNaN(camIdToCheck)) return false

				const isConnected = list.includes(camIdToCheck)
				return desired === 'on' ? isConnected : !isConnected
			},
		},

		APCRConnectionStatus: {
			type: 'boolean',
			name: 'APC-R Connection Status',
			description:
				'Change style when the specified APC-R is connected (based on APCR_CON_LIST). If ID is empty, uses the currently selected camera (CAM) as the ID to check.',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 200, 0),
			},
			options: [
				{
					// Optional. If empty -> use currently selected camera (self.MIDDLE.CAM)
					type: 'textinput',
					label: 'APC-R ID (optional)',
					id: 'apcr_id',
					default: '',
					regex: '^[0-9]*$',
					regexMessage: 'Only numbers are allowed',
				},
				{
					type: 'dropdown',
					label: 'Status',
					id: 'status',
					default: 'on',
					choices: [
						{ id: 'on', label: 'Connected' },
						{ id: 'off', label: 'Disconnected' },
					],
				},
			],
			callback: function (feedback) {
				const desired = feedback.options.status // 'on' or 'off'
				const list = self.MIDDLE.APCR_CON_LIST ?? []

				// Determine which ID to test:
				// - If user entered one, use it
				// - Otherwise use currently selected camera from the frame (CAMx)
				const raw = String(feedback.options.apcr_id ?? '').trim()
				const idToCheck = raw !== '' ? Number(raw) : Number(self.MIDDLE.CAM)

				if (!Array.isArray(list) || Number.isNaN(idToCheck)) return false

				const isConnected = list.includes(idToCheck)
				return desired === 'on' ? isConnected : !isConnected
			},
		},

		AutofocusStatus: {
			type: 'boolean',
			name: 'Autofocus status',
			description: 'Change style when autofocus is enabled/disabled on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 255, 0), // green when condition is true
			},
			options: [
				{
					type: 'dropdown',
					label: 'Status',
					id: 'status',
					default: 'on',
					choices: [
						{ id: 'on', label: 'AF On' },
						{ id: 'off', label: 'AF Off' },
					],
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const desired = feedback.options.status
				const af = stateFor(feedback).AF // "0" or "1" or undefined

				if (af === undefined) return false

				const isOn = af === '1'
				return desired === 'on' ? isOn : !isOn
			},
		},

		// ND filter of the selected camera, from the feed's `aND` token (denominator, or clear).
		NDStatus: {
			type: 'boolean',
			name: 'ND filter status',
			description: 'Change style when the ND filter of the current camera is clear, or at a given density',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 255, 0), // green when condition is true
			},
			options: [
				{
					type: 'dropdown',
					label: 'ND filter',
					id: 'nd',
					default: 'CLEAR',
					choices: [
						{ id: 'CLEAR', label: 'Clear (no ND)' },
						{ id: 'ANY', label: 'Any ND engaged' },
						{ id: '4', label: '1/4' },
						{ id: '16', label: '1/16' },
						{ id: '64', label: '1/64' },
						{ id: '256', label: '1/256' },
						{ id: '1024', label: '1/1024' },
					],
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const desired = feedback.options.nd
				const nd = stateFor(feedback).ND // "CLEAR", a denominator string, or undefined
				if (nd === undefined) return false
				if (desired === 'ANY') return nd !== 'CLEAR'
				return nd === desired
			},
		},

		// Battery of the selected camera (or of a given camera with Monitor all cameras), from the feed's
		// `aBAT` / `aPWR` tokens (Middle Control 4.1+). Unknown ('-' or an older app) never lights the button.
		BatteryLevel: {
			type: 'boolean',
			name: 'Battery level',
			description: 'Change style when the camera battery is at or below a level (Middle Control 4.1 or later)',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(255, 80, 0), // orange = low battery
			},
			options: [
				{
					type: 'number',
					label: 'At or below (%)',
					id: 'threshold',
					default: 20,
					min: 0,
					max: 100,
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const bat = stateFor(feedback).BAT // number, '-' or undefined
				if (typeof bat !== 'number') return false
				const threshold = Number(feedback.options.threshold)
				return bat <= (Number.isFinite(threshold) ? threshold : 20)
			},
		},

		PowerSource: {
			type: 'boolean',
			name: 'Power source',
			description: 'Change style when the camera runs on mains power or on its battery (Middle Control 4.1 or later)',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 255, 0), // green when condition is true
			},
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'source',
					default: 'A',
					choices: [
						{ id: 'A', label: 'Mains / DC (AC)' },
						{ id: 'B', label: 'Battery' },
					],
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const pwr = stateFor(feedback).PWR // 'B', 'A', '-' or undefined
				if (pwr !== 'A' && pwr !== 'B') return false
				return pwr === feedback.options.source
			},
		},

		// Sleep state of the camera's APC-R gimbal, from the feed's `GIMBAL_SLEEP` token (Middle Control 4.2.2+). It is
		// the state the gimbal itself reports, so a sleep or wake sent from anywhere shows. With several APC-Rs on one
		// camera it is lit only when all of them sleep. No APC-R online, no state yet or an older app: never lit.
		GimbalAsleep: {
			type: 'boolean',
			name: 'Gimbal asleep',
			description: 'Change style while the APC-R gimbal of the camera is asleep (Middle Control 4.2.2 or later)',
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(40, 60, 160), // dark blue = asleep
			},
			options: [CAMERA_OPT],
			callback: function (feedback) {
				return stateFor(feedback).GIMBAL_SLEEP === '1'
			},
		},

		DigitalZoomStatus: {
			type: 'boolean',
			name: 'Digital zoom status',
			description: 'Change style when digital zoom is enabled/disabled on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 0, 255), // blue when condition is true
			},
			options: [
				{
					type: 'dropdown',
					label: 'Status',
					id: 'status',
					default: 'on',
					choices: [
						{ id: 'on', label: 'DZoom On' },
						{ id: 'off', label: 'DZoom Off' },
					],
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const desired = feedback.options.status
				const dz = stateFor(feedback).DZOOM // "0" or "1" or undefined

				if (dz === undefined) return false

				const isOn = dz === '1'
				return desired === 'on' ? isOn : !isOn
			},
		},

		CurrentPresetActive: {
			type: 'boolean',
			name: 'Current preset active',
			description: 'Change style when this preset number is active on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(255, 255, 0), // yellow when condition is true
			},
			options: [
				{
					type: 'number',
					label: 'Preset number (0 = none)',
					id: 'preset',
					default: 1,
					min: 0,
					max: 12,
					range: true,
				},
				CAMERA_OPT,
			],
			callback: function (feedback) {
				const desiredPreset = String(feedback.options.preset) // "0".."12"
				const activePreset = stateFor(feedback).PRESET_ACTIVE // "0".."12" or undefined

				if (activePreset === undefined) return false

				return activePreset === desiredPreset
			},
		},

		ShakeRunning: {
			type: 'boolean',
			name: 'Automation: Camera Shake running',
			description: 'Change style while the Camera Shake automation is running on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(180, 90, 255), // purple = Camera Shake identity colour
			},
			options: [CAMERA_OPT],
			callback: function (feedback) {
				return stateFor(feedback).SHAKE_RUN === '1'
			},
		},

		ZoomLoopRunning: {
			type: 'boolean',
			name: 'Automation: Zoom Loop running',
			description: 'Change style while the Zoom Loop automation is running on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(0, 200, 0), // green = Zoom Loop identity colour
			},
			options: [CAMERA_OPT],
			callback: function (feedback) {
				return stateFor(feedback).ZLOOP_RUN === '1'
			},
		},

		PresetsSequenceRunning: {
			type: 'boolean',
			name: 'Automation: Presets Sequence running',
			description: 'Change style while the Presets Sequence automation is running on the current camera',
			defaultStyle: {
				color: combineRgb(0, 0, 0),
				bgcolor: combineRgb(8, 130, 255), // blue = Presets Sequence identity colour
			},
			options: [CAMERA_OPT],
			callback: function (feedback) {
				return stateFor(feedback).PRESETSEQ_RUN === '1'
			},
		},
	}
}
