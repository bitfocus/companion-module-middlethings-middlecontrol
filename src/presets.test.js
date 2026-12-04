import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getPresetDefinitions } from './presets.js'
import { getFeedbackDefinitions } from './feedbacks.js'
import { getActionDefinitions } from './actions.js'
import { getVariables } from './variables.js'

test('presets only use actions, feedbacks, feedback options and variables that exist', () => {
	const actions = getActionDefinitions({})
	const feedbacks = getFeedbackDefinitions({ MIDDLE: {}, camState: {} })
	const variables = new Set(getVariables().map((v) => v.variableId))
	for (const [id, p] of Object.entries(getPresetDefinitions())) {
		for (const step of p.steps ?? []) {
			for (const list of Object.values(step)) {
				for (const a of list) assert.ok(actions[a.actionId], `${id}: unknown action ${a.actionId}`)
			}
		}
		for (const f of p.feedbacks ?? []) {
			const def = feedbacks[f.feedbackId]
			assert.ok(def, `${id}: unknown feedback ${f.feedbackId}`)
			const optionIds = new Set(def.options.map((o) => o.id))
			for (const k of Object.keys(f.options ?? {})) assert.ok(optionIds.has(k), `${id}: ${f.feedbackId} has no ${k}`)
		}
		for (const [, v] of String(p.style?.text ?? '').matchAll(/\$\(middlecontrol:([A-Za-z0-9_]+)\)/g)) {
			assert.ok(variables.has(v), `${id}: unknown variable ${v}`)
		}
	}
})

test('Gimbal Sleep / Wake status button: shows the state of the selected camera, sends nothing', () => {
	const p = getPresetDefinitions().status_gimbal_sleep
	assert.equal(p.category, 'Status (buttons)')
	assert.equal(p.style.text, 'GIMBAL\n$(middlecontrol:GIMBAL_SLEEP_var)')
	assert.deepEqual(p.steps, [{ down: [], up: [] }])
	assert.deepEqual(
		p.feedbacks.map((f) => [f.feedbackId, f.options.camera_id]),
		[['GimbalAsleep', '']],
	)
})
