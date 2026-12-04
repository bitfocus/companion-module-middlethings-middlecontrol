import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getFeedbackDefinitions } from './feedbacks.js'
import { parseFrame, toState } from './lib.js'

// A stand-in for the module instance: the selected camera's state plus the per-camera states.
function fakeSelf(mainFrame, camFrames = {}) {
	const camState = {}
	for (const [cam, frame] of Object.entries(camFrames)) camState[cam] = toState(parseFrame(frame))
	return { MIDDLE: toState(parseFrame(mainFrame)), camState }
}
const fb = (options) => ({ options })

test('BatteryLevel: at or below the threshold, unknown never alarms', () => {
	const defs = getFeedbackDefinitions(fakeSelf('CAM1;aBAT15;aPWRB', { 3: 'CAM3;aBAT80;aPWRB', 4: 'CAM4;aBAT-;aPWR-' }))
	const cb = defs.BatteryLevel.callback
	assert.equal(cb(fb({ threshold: 20, camera_id: '' })), true)
	assert.equal(cb(fb({ threshold: 10, camera_id: '' })), false)
	assert.equal(cb(fb({ threshold: 15, camera_id: '' })), true) // "at or below" includes equality
	assert.equal(cb(fb({ camera_id: '' })), true) // no threshold saved yet → 20
	assert.equal(cb(fb({ threshold: 20, camera_id: '3' })), false) // camera 3 at 80 %
	assert.equal(cb(fb({ threshold: 90, camera_id: '3' })), true)
	assert.equal(cb(fb({ threshold: 100, camera_id: '4' })), false) // '-' = no reading, never lit
	assert.equal(cb(fb({ threshold: 100, camera_id: '9' })), false) // unknown camera
	// An app older than 4.1 sends no token at all
	const old = getFeedbackDefinitions(fakeSelf('CAM1;REC0;AF1'))
	assert.equal(old.BatteryLevel.callback(fb({ threshold: 100, camera_id: '' })), false)
})

test('PowerSource: mains or battery, unknown lights nothing', () => {
	const defs = getFeedbackDefinitions(fakeSelf('CAM1;aBAT-;aPWRA', { 2: 'CAM2;aBAT55;aPWRB', 5: 'CAM5;aBAT-;aPWR-' }))
	const cb = defs.PowerSource.callback
	assert.equal(cb(fb({ source: 'A', camera_id: '' })), true)
	assert.equal(cb(fb({ source: 'B', camera_id: '' })), false)
	assert.equal(cb(fb({ source: 'B', camera_id: '2' })), true)
	assert.equal(cb(fb({ source: 'A', camera_id: '2' })), false)
	assert.equal(cb(fb({ source: 'A', camera_id: '5' })), false)
	assert.equal(cb(fb({ source: 'B', camera_id: '5' })), false)
})

test('GimbalAsleep: lit only while the gimbal sleeps; awake, no APC-R and an older app light nothing', () => {
	const defs = getFeedbackDefinitions(
		fakeSelf('CAM1;GIMBAL_SLEEP1', { 2: 'CAM2;GIMBAL_SLEEP0', 3: 'CAM3;GIMBAL_SLEEP1', 4: 'CAM4;GIMBAL_SLEEP-' }),
	)
	const cb = defs.GimbalAsleep.callback
	assert.equal(cb(fb({ camera_id: '' })), true) // the selected camera
	assert.equal(cb(fb({ camera_id: '2' })), false) // awake
	assert.equal(cb(fb({ camera_id: '3' })), true)
	assert.equal(cb(fb({ camera_id: '4' })), false) // '-' = no APC-R online on that camera, or no state yet
	assert.equal(cb(fb({ camera_id: '9' })), false) // unknown camera (or Monitor all cameras off)
	const awake = getFeedbackDefinitions(fakeSelf('CAM1;GIMBAL_SLEEP0'))
	assert.equal(awake.GimbalAsleep.callback(fb({ camera_id: '' })), false)
	// Middle Control older than 4.2.2 sends no token at all
	const old = getFeedbackDefinitions(fakeSelf('CAM1;REC0;AF1'))
	assert.equal(old.GimbalAsleep.callback(fb({ camera_id: '' })), false)
})

test('every feedback is in the FEEDBACK_IDS refresh list of main.js (and nothing stale is)', () => {
	// main.js cannot be imported here (it starts the module), so read the array from its text.
	const src = readFileSync(new URL('./main.js', import.meta.url), 'utf8')
	const m = src.match(/const FEEDBACK_IDS = \[([^\]]*)\]/)
	assert.ok(m, 'FEEDBACK_IDS not found in main.js')
	const listed = [...m[1].matchAll(/'([A-Za-z]+)'/g)].map((x) => x[1]).sort()
	const defined = Object.keys(getFeedbackDefinitions(fakeSelf('CAM1'))).sort()
	assert.deepEqual(listed, defined)
})

test('every state field a feedback reads is in the refresh signature of main.js (or the button never updates)', () => {
	// _checkFeedbacksIfChanged() re-runs the feedbacks only when its signature changes. stateFor() reads the selected
	// camera (m.*) or a camera picked by number (st.*), so the fields it reads must be in both parts.
	const main = readFileSync(new URL('./main.js', import.meta.url), 'utf8')
	const body = main.match(/_checkFeedbacksIfChanged\(\) \{([\s\S]*?)\n\t\}/)
	assert.ok(body, '_checkFeedbacksIfChanged not found in main.js')
	const signed = (re) => new Set([...body[1].matchAll(re)].map((x) => x[1]))
	const selected = signed(/\bm\.([A-Za-z_]+)/g)
	const perCamera = signed(/\bst\.([A-Za-z_]+)/g)
	const src = readFileSync(new URL('./feedbacks.js', import.meta.url), 'utf8')
	const read = (re) => [...new Set([...src.matchAll(re)].map((x) => x[1]))]
	const viaStateFor = read(/stateFor\(feedback\)\.([A-Za-z_]+)/g)
	assert.ok(viaStateFor.includes('GIMBAL_SLEEP'))
	for (const f of viaStateFor) {
		assert.ok(selected.has(f), `${f} is missing from the selected-camera part of the signature`)
		assert.ok(perCamera.has(f), `${f} is missing from the per-camera part of the signature`)
	}
	for (const f of read(/self\.MIDDLE\.([A-Za-z_]+)/g)) {
		assert.ok(selected.has(f), `${f} is missing from the signature`)
	}
})
