import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getVariables, perCameraVariables } from './variables.js'
import { toVars, toCamVars } from './lib.js'

test('every selected-camera value has a variable definition, and every definition a value', () => {
	// A value without a definition never shows in Companion; a definition without a value stays on '-'.
	const defined = getVariables()
		.map((v) => v.variableId)
		.sort()
	assert.deepEqual(Object.keys(toVars({})).sort(), defined)
	assert.ok(defined.includes('GIMBAL_SLEEP_var'))
})

test('per-camera variables: one definition per value, gimbal sleep included', () => {
	const defs = perCameraVariables(['3'])
	assert.deepEqual(Object.keys(toCamVars('3', {})).sort(), defs.map((v) => v.variableId).sort())
	const sleep = defs.find((v) => v.variableId === 'cam3_gimbal_sleep')
	assert.equal(sleep?.name, 'Camera 3: Gimbal sleep (Asleep / Awake)')
})
