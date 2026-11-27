// commands.js — single source of truth for BUILDING Middle Control wire commands.
//
// The static command tokens themselves live in the CHOICES_* dropdown arrays in
// actions.js (those are UI choice lists whose ids are the wire tokens). This file
// owns the *construction* of the templated/parameterised commands so the format
// strings aren't scattered across action callbacks, and so the optional camera
// target ("@C<n>") suffix is applied one consistent way everywhere.
//
// Builders return a ready-to-send string, or `null` when the input is invalid
// (non-numeric where a number is required). Callers must skip the send on null.
// For valid input the output is byte-identical to the previous inline code.

// Accept a trimmed signed integer string -> Number, else null. Mirrors what the
// Middle Control app can actually parse for these integer commands (it uses
// Int(...) / Double(...) and silently drops anything non-numeric).
export function toInt(raw) {
	const s = String(raw ?? '').trim()
	if (!/^-?\d+$/.test(s)) return null
	return parseInt(s, 10)
}

function clamp(n, min, max) {
	return Math.min(max, Math.max(min, n))
}

// Append "@C<digits>" when a camera number is supplied. Digits-only: matches the
// strictest of the previous callbacks (sendcameracommand stripped non-digits;
// the others were UI-regex-guarded to digits), so it's a no-op for valid input
// and just hardens the gimbal/speed paths against variable-injected junk.
export function withCamera(cmd, camRaw) {
	const digits = String(camRaw ?? '').replace(/[^\d]/g, '')
	return digits !== '' ? `${cmd}@C${digits}` : cmd
}

// CAM<id> — select the active camera. (selectcameraID)
// Preserves exact value; rejects non-numeric.
export function selectCamera(idRaw) {
	const n = toInt(idRaw)
	if (n === null) return null
	return `CAM${n}`
}

// PRESET<n>C<id> (recall) / SPRESET<n>C<id> (save). (preset)
// mode: 'RECALL' | 'SAVE'. Rejects if either number is non-numeric.
export function preset(mode, numberRaw, camIdRaw) {
	const num = toInt(numberRaw)
	const cam = toInt(camIdRaw)
	if (num === null || cam === null) return null
	const prefix = mode === 'SAVE' ? 'SPRESET' : 'PRESET'
	return `${prefix}${num}C${cam}`
}

// PRES_D<duration>[@C<id>]. (preset_transition)
// Duration may be fractional seconds, so accept any finite number; reject junk. The optional
// camera suffix is understood by Middle Control 4.1+ (older versions ignore the whole command
// when it is present, so the action only adds it when a camera is actually filled in).
export function presetTransition(durRaw, camRaw) {
	const s = String(durRaw ?? '').trim()
	const n = Number(s)
	if (s === '' || !Number.isFinite(n)) return null
	return withCamera(`PRES_D${s}`, camRaw) // keep the user's exact numeric text (e.g. "1.5")
}

// PTS<v> (Pan/Tilt) / ZS<v> (Zoom) speed, 0..100. (setspeed)
// mode: 'PanTilt' | 'Zoom'. Clamps to the UI-declared 0..100; rejects non-numeric.
// Pan/tilt keeps tenths below 10% (Middle Control 4.1+ reads e.g. PTS2.5; older versions ignore
// a decimal value) and sends whole numbers from 10% up, matching what the app itself stores.
// Zoom speed is always a whole number.
export function setSpeed(mode, valueRaw, camRaw) {
	const s = String(valueRaw ?? '').trim()
	const n = Number(s)
	if (s === '' || !Number.isFinite(n)) return null
	const v = clamp(n, 0, 100)
	let text
	if (mode !== 'Zoom' && v < 10) {
		const tenths = Math.round(v * 10) / 10
		text = Number.isInteger(tenths) ? String(tenths) : tenths.toFixed(1)
	} else {
		text = String(Math.round(v))
	}
	return withCamera((mode === 'Zoom' ? 'ZS' : 'PTS') + text, camRaw)
}

// STOPPRESET / STOPPRESET@C<id> — stop the running preset. (stoppreset)
// Bare STOPPRESET stops the currently active camera, or ALL cameras when the app
// is in All-Cameras mode — exactly like the app's on-screen Stop button. An
// optional camera id appends "@C<id>" to stop the preset on that specific camera
// regardless of the active selection (honoured by the app's udpStopPreset path,
// which passes the id through to stopPresetExecution(camID:)).
export function stopPreset(camRaw) {
	return withCamera('STOPPRESET', camRaw)
}

// aGLOB;aP<pan>;aT<tilt>;aR<roll>;aZ<zoom>;<duration>. (sendabs)
// Advanced/custom absolute positioning — preserves the exact field text (values
// may be signed/fractional, and the app clamps server-side). No rejection so the
// "always send all fields" behaviour is unchanged.
export function absGimbal({ pan, tilt, roll, zoom, duration }) {
	return `aGLOB;aP${pan};aT${tilt};aR${roll};aZ${zoom};${duration}`
}

// Automations — one effect (cue) per command, optional "@C<id>". (automation action)
// Effects: shake (Camera Shake), zloop (Zoom Loop), presetseq (Presets Sequence).
// Each op maps to the app's handleAutomationCommand vocabulary; the app clamps all
// ranges server-side, so we just forward the exact numeric text. Value ops require a
// finite number; start/stop take none. Boomerang is intentionally not offered (its
// engine isn't implemented app-side). Returns null on invalid input (caller skips send).
const AUTOMATION_CMDS = {
	shake: { start: 'SHAKE-START', stop: 'SHAKE-STOP', speed: 'SHAKE-SPEED', ampl: 'SHAKE-AMPL' },
	zloop: {
		start: 'ZLOOP-START',
		stop: 'ZLOOP-STOP',
		speed: 'ZLOOP-SPEED',
		rest: 'ZLOOP-RESTDURATION',
		dur: 'ZLOOP-DURATION',
	},
	presetseq: {
		start: 'PRESETSEQ-START',
		stop: 'PRESETSEQ-STOP',
		rest: 'PRESETSEQ-RESTDURATION',
		speed: 'PRESETSEQ-SPEED',
		bank: 'PRESETSEQ-BANK',
	},
}
const AUTOMATION_VALUE_OPS = new Set(['speed', 'ampl', 'rest', 'dur', 'bank'])

export function automation(type, op, valueRaw, camRaw) {
	const table = AUTOMATION_CMDS[type]
	if (!table) return null
	const base = table[op]
	if (!base) return null
	if (AUTOMATION_VALUE_OPS.has(op)) {
		const s = String(valueRaw ?? '').trim()
		if (s === '' || !Number.isFinite(Number(s))) return null
		return withCamera(base + s, camRaw) // keep the user's exact numeric text (e.g. "2.5")
	}
	return withCamera(base, camRaw)
}

// FOCUS+<size> / FOCUS-<size> — ONE focus step of exactly <size> (fraction of the lens travel,
// 0 < size ≤ 1), optional "@C<id>". (focus_step action) Middle Control ≥ 4.0.4: a bare FOCUS±
// behaves like the app's own focus button (fine first step, ramp while repeated, release after
// the stream stops), so a FIXED step needs its size spelled out — "0.01" is the step the bare
// command used before 4.0.4. The size text is forwarded as typed (the app clamps above 1);
// non-numeric, non-positive or non-finite sizes return null (caller skips the send).
export function focusStep(direction, sizeRaw, camRaw) {
	const sign = direction === 'out' || direction === '-' ? '-' : '+'
	const s = String(sizeRaw ?? '').trim()
	const n = Number(s)
	if (s === '' || !Number.isFinite(n) || n <= 0) return null
	return withCamera(`FOCUS${sign}${s}`, camRaw)
}

// PRES_E<easing> — preset transition easing, 0 (linear) … 100, one value for all cameras like
// PRES_D (APC-R firmware 2.0 or later). (preset_ease action) Rounded and clamped to 0..100;
// rejects non-numeric input.
export function presetEase(valueRaw) {
	const s = String(valueRaw ?? '').trim()
	const n = Number(s)
	if (s === '' || !Number.isFinite(n)) return null
	return `PRES_E${clamp(Math.round(n), 0, 100)}`
}

// ND<denominator> / NDCLEAR — absolute ND filter, optional "@C<id>". (nd_set action)
// The app takes a denominator (4 = 1/4, 16, 64, 256, 1024 ride the standard ladder; any other value
// 2..4096 goes to Sony variable-ND bodies) or CLEAR / OFF / THROUGH for no filter. `choice` is the
// dropdown id ('CLEAR', a ladder value, or 'custom' → `customRaw`). Rejects a non-numeric or
// non-positive custom value (caller skips the send).
export function ndFilter(choice, customRaw, camRaw) {
	const c = String(choice ?? '').trim()
	if (c.toUpperCase() === 'CLEAR') return withCamera('NDCLEAR', camRaw)
	const raw = c === 'custom' ? String(customRaw ?? '').trim() : c
	if (!/^\d+$/.test(raw) || parseInt(raw, 10) <= 0) return null
	return withCamera(`ND${parseInt(raw, 10)}`, camRaw)
}

// MASK:<list> — restrict the NEXT preset recall on this connection to the ticked settings. (preset
// action, "Settings to recall: Custom") Sent right before PRESET<n>C<id>. Middle Control 4.1 builds
// from 2026-10-28 apply it to that one recall (the camera's own limits still apply, e.g. no WB
// recall on plain VISCA); older versions ignore it and recall with the app's own tick boxes.
// `flags`: { pt, zoom, focus, iris, iso, wb } booleans. Returns null when nothing is ticked.
const RECALL_FLAG_TOKENS = [
	['pt', 'PT'],
	['zoom', 'ZOOM'],
	['focus', 'FOCUS'],
	['iris', 'IRIS'],
	['iso', 'ISO'],
	['wb', 'WB'],
]
export function recallMask(flags) {
	const list = RECALL_FLAG_TOKENS.filter(([k]) => flags && flags[k]).map(([, token]) => token)
	return list.length > 0 ? `MASK:${list.join(',')}` : null
}

// ATEMLINK_OFF / ATEMLINK_ON / ATEMLINK_LOCK — ATEM Link's mode, as on the Camera page. (atem_link action)
// Off and On: Middle Control 4.1+; Lock: 5.0+ (older versions ignore it). The app refuses On and Lock without a Pro
// licence.
export function atemLink(mode) {
	if (mode === 'lock') return 'ATEMLINK_LOCK'
	return mode === 'on' || mode === true ? 'ATEMLINK_ON' : 'ATEMLINK_OFF'
}

// aHUE<-180..180> / aLUMAMIX<0..100>[@C<id>] — absolute hue (degrees) and luma mix (%). (ccu_set action)
// Middle Control 4.1+ (older versions ignore both). Rounded and clamped; rejects non-numeric input.
export function ccuSet(param, valueRaw, camRaw) {
	const s = String(valueRaw ?? '').trim()
	const n = Number(s)
	if (s === '' || !Number.isFinite(n)) return null
	if (param === 'hue') return withCamera(`aHUE${clamp(Math.round(n), -180, 180)}`, camRaw)
	if (param === 'lumamix') return withCamera(`aLUMAMIX${clamp(Math.round(n), 0, 100)}`, camRaw)
	return null
}
