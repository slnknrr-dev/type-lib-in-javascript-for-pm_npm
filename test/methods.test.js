//Methods: every function, on the values the README names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as ez from '../src/type-ez.js';

test('1 · containers', () => {
	assert.equal(ez.isArray([]), true);
	assert.equal(ez.isArray(new Uint8Array(1)), false);
	assert.equal(ez.isTypedArray(Buffer.alloc(8)), true);
	assert.equal(ez.isTypedArray(new DataView(new ArrayBuffer(1))), false);
	assert.equal(ez.isTypedArray([]), false);
	assert.equal(ez.isTypedArrayOf(Buffer.alloc(8), Uint8Array), true);
	assert.equal(ez.isTypedArrayOf(Buffer.alloc(8), 'Uint8Array'), true);
	assert.equal(ez.isTypedArrayOf(new Int8Array(1), Uint8Array), false);
	assert.equal(ez.isTypedArrayOf(new Uint8ClampedArray(1), 'Uint8ClampedArray'), true);
	assert.equal(ez.isTypedArrayOf([], Array), false);
	assert.equal(ez.isTypedArrayOf(new Uint8Array(1), 8), false);
	assert.equal(ez.isArrayBuffer(new ArrayBuffer(1)), true);
	assert.equal(ez.isArrayBuffer(new SharedArrayBuffer(1)), false);
	assert.equal(ez.isSharedArrayBuffer(new SharedArrayBuffer(1)), true);
	assert.equal(ez.isSharedArrayBuffer(new ArrayBuffer(1)), false);
	assert.equal(ez.isAnyArrayBuffer(new ArrayBuffer(1)), true);
	assert.equal(ez.isAnyArrayBuffer(new SharedArrayBuffer(1)), true);
	assert.equal(ez.isAnyArrayBuffer(new Uint8Array(1)), false);
	assert.equal(ez.isDataView(new DataView(new ArrayBuffer(1))), true);
	assert.equal(ez.isDataView(new Uint8Array(1)), false);
	assert.equal(ez.isMap(new Map()), true);
	assert.equal(ez.isSet(new Set()), true);
	assert.equal(ez.isSet(new Map()), false);
	assert.equal(ez.isWeakMap(new WeakMap()), true);
	assert.equal(ez.isWeakSet(new WeakSet()), true);
	assert.equal(ez.isWeakSet(new Set()), false);
});

test('2 · values with a slot', () => {
	assert.equal(ez.isPromise(Promise.resolve()), true);
	assert.equal(ez.isPromise((async () => {})()), true);
	assert.equal(ez.isThenable({ then() {} }), true);
	assert.equal(ez.isDate(new Date()), true);
	assert.equal(ez.isDate(new Date(NaN)), true);
	assert.equal(ez.isDate(Date.now()), false);
	assert.equal(ez.isRegExp(/x/g), true);
	assert.equal(ez.isRegExp('x'), false);
	assert.equal(ez.isError(new Error('x')), true);
	assert.equal(ez.isError(new RangeError('x')), true);
	assert.equal(ez.isArguments((function () { return arguments; })(1)), true);
	assert.equal(ez.isArguments([1]), false);
	for (const v of [new Number(1), Object('x'), Object(1n), Object(Symbol()), new Boolean(false)]) assert.equal(ez.isBoxedPrimitive(v), true);
	for (const v of [1, 'x', 1n, Symbol(), false]) assert.equal(ez.isBoxedPrimitive(v), false);
	assert.equal(ez.isPlainObject({}), true);
	assert.equal(ez.isPlainObject({ a: 1 }), true);
	assert.equal(ez.isPlainObject(Object.create(null)), true);
	assert.equal(ez.isPlainObject(JSON.parse('{"a":[1]}')), true);
	assert.equal(ez.isPlainObject(Math), false);
	assert.equal(ez.isPlainObject(new (class A {})()), false);
	assert.equal(ez.isPlainObject([]), false);
	assert.equal(ez.isPlainObject(null), false);
});

test('3 · functions', () => {
	const o = { m() {}, async am() {}, *g() {}, async *ag() {} };
	function plain() {}
	assert.equal(ez.isAsyncFunction(async () => {}), true);
	assert.equal(ez.isAsyncFunction(async function () {}), true);
	assert.equal(ez.isAsyncFunction(o.am), true);
	assert.equal(ez.isAsyncFunction(async function* () {}), false);
	assert.equal(ez.isAsyncFunction(() => {}), false);
	assert.equal(ez.isGeneratorFunction(function* () {}), true);
	assert.equal(ez.isGeneratorFunction(o.g), true);
	assert.equal(ez.isGeneratorFunction(plain), false);
	assert.equal(ez.isAsyncGeneratorFunction(async function* () {}), true);
	assert.equal(ez.isAsyncGeneratorFunction(o.ag), true);
	assert.equal(ez.isAsyncGeneratorFunction(function* () {}), false);
	assert.equal(ez.isClass(class {}), true);
	assert.equal(ez.isClass(class A extends Map {}), true);
	assert.equal(ez.isClass(Map), false);
	assert.equal(ez.isClass(plain), false);
	assert.equal(ez.isArrowFunction(() => {}), true);
	assert.equal(ez.isArrowFunction(async x => x), true);
	assert.equal(ez.isArrowFunction(plain), false);
	assert.equal(ez.isArrowFunction(o.m), false);
	assert.equal(ez.isBoundFunction(plain.bind(null)), true);
	assert.equal(ez.isBoundFunction(Math.max.bind(null)), true);
	assert.equal(ez.isBoundFunction(plain), false);
	assert.equal(ez.isBoundFunction(Math.max), false);
	assert.equal(ez.isBoundFunction(Object.defineProperty(function () {}, 'name', { value: 'bound f' })), false);
	assert.equal(ez.isNativeFunction(Math.max), true);
	assert.equal(ez.isNativeFunction(Map), true);
	assert.equal(ez.isNativeFunction(plain), false);
	assert.equal(ez.isNativeFunction(plain.bind(null)), false);
	for (const f of [class {}, plain, Map, plain.bind(null), Function]) assert.equal(ez.isConstructor(f), true, f.name);
	for (const f of [() => {}, o.m, async function () {}, function* () {}, Math.max, Math.max.bind(null)]) assert.equal(ez.isConstructor(f), false, f.name);
	assert.equal(ez.isConstructor({}), false);
});

test('4 · iteration', () => {
	assert.equal(ez.isIterator([].values()), true);
	assert.equal(ez.isIterator(new Map().entries()), true);
	assert.equal(ez.isIterator({ next() {} }), true);
	assert.equal(ez.isIterator(new Map()), false);
	assert.equal(ez.isIterator([]), false);
	assert.equal(ez.isAsyncIterator((async function* () {})()), true);
	assert.equal(ez.isAsyncIterator({ next() {}, [Symbol.asyncIterator]() { return this; } }), true);
	assert.equal(ez.isGenerator((function* () {})()), true);
	assert.equal(ez.isGenerator({ next() {}, return() {}, throw() {} }), false);
	assert.equal(ez.isGenerator([].values()), false);
	assert.equal(ez.isAsyncGenerator((async function* () {})()), true);
	assert.equal(ez.isAsyncGenerator((function* () {})()), false);
	assert.equal(ez.isIterable('abc'), true);
	assert.equal(ez.isIterable([]), true);
	assert.equal(ez.isIterable(new Map()), true);
	assert.equal(ez.isIterable({}), false);
	assert.equal(ez.isIterable(1), false);
	assert.equal(ez.isAsyncIterable((async function* () {})()), true);
	assert.equal(ez.isAsyncIterable([]), false);
});

test('5 · kinds', () => {
	assert.equal(ez.constructorName(new Map()), 'Map');
	assert.equal(ez.constructorName(Object.create(null)), undefined);
	assert.equal(ez.constructorName(1), undefined);
	assert.equal(ez.toStringTag(Buffer.alloc(0)), 'Uint8Array');
	assert.equal(ez.toStringTag(new Map()), 'Map');
	assert.equal(ez.toStringTag({}), undefined);
	assert.deepEqual(ez.typedArrayKind(new Float32Array(2)), { kind: 'float', bits: 32, clamped: false, bytesPerElement: 4 });
	assert.deepEqual(ez.typedArrayKind(Buffer.alloc(1)), { kind: 'uint', bits: 8, clamped: false, bytesPerElement: 1 });
	assert.deepEqual(ez.typedArrayKind(new Uint8ClampedArray(1)), { kind: 'uint', bits: 8, clamped: true, bytesPerElement: 1 });
	assert.deepEqual(ez.typedArrayKind(new BigInt64Array(1)), { kind: 'bigint', bits: 64, clamped: false, bytesPerElement: 8 });
	assert.deepEqual(ez.typedArrayKind(new BigUint64Array(1)), { kind: 'biguint', bits: 64, clamped: false, bytesPerElement: 8 });
	assert.deepEqual(ez.typedArrayKind(new Int16Array(1)), { kind: 'int', bits: 16, clamped: false, bytesPerElement: 2 });
	assert.equal(ez.typedArrayKind([]), undefined);
	assert.equal(ez.typedArrayKind(null), undefined);
	assert.equal(ez.errorName(new TypeError('x')), 'TypeError');
	assert.equal(ez.errorName(new (class MyValidationError extends Error {})('x')), 'MyValidationError');
	assert.equal(ez.errorName({}), undefined);
	assert.equal(ez.boxedType(Object(1)), 'number');
	assert.equal(ez.boxedType(Object('x')), 'string');
	assert.equal(ez.boxedType(new Boolean(true)), 'boolean');
	assert.equal(ez.boxedType(Object(Symbol())), 'symbol');
	assert.equal(ez.boxedType(Object(1n)), 'bigint');
	assert.equal(ez.boxedType(1), undefined);
	const none = { async: false, generator: false, class: false, arrow: false, method: false, bound: false, native: false, constructible: false };
	assert.deepEqual(ez.functionKind(function () {}), { ...none, constructible: true });
	assert.deepEqual(ez.functionKind(async () => {}), { ...none, async: true, arrow: true });
	assert.deepEqual(ez.functionKind(class {}), { ...none, class: true, constructible: true });
	assert.deepEqual(ez.functionKind(Math.max), { ...none, native: true });
	assert.deepEqual(ez.functionKind({ m() {} }.m), { ...none, method: true });
	assert.equal(ez.functionKind(function () {}.bind(null)).bound, true);
	assert.equal(ez.functionKind({}), undefined);
});

test('6 · everyday questions', () => {
	for (const v of [null, undefined, true, 1, 1n, 'x', Symbol()]) assert.equal(ez.isPrimitive(v), true);
	for (const v of [{}, [], () => {}, Object(1)]) assert.equal(ez.isPrimitive(v), false);
	const cases = [
		[null, 'null'], [undefined, 'undefined'], [true, 'boolean'], [1, 'number'], [1n, 'bigint'], ['x', 'string'], [Symbol(), 'symbol'],
		[function () {}, 'function'], [() => {}, 'function'], [class {}, 'class'], [function* () {}, 'generatorfunction'],
		[async () => {}, 'asyncfunction'], [async function* () {}, 'asyncgeneratorfunction'],
		[[], 'array'], [Buffer.alloc(1), 'typedarray'], [new ArrayBuffer(1), 'arraybuffer'], [new SharedArrayBuffer(1), 'arraybuffer'],
		[new DataView(new ArrayBuffer(1)), 'dataview'], [new Map(), 'map'], [new Set(), 'set'], [new WeakMap(), 'weakmap'],
		[new WeakSet(), 'weakset'], [Promise.resolve(), 'promise'], [new Date(), 'date'], [/x/, 'regexp'], [new Error('x'), 'error'],
		[(function () { return arguments; })(), 'arguments'], [Object(1), 'boxed'], [(function* () {})(), 'generator'],
		[(async function* () {})(), 'asyncgenerator'], [[].values(), 'iterator'], [{}, 'plain'], [{ then() {} }, 'plain'],
		[Object.create(null), 'plain'], [new (class A {})(), 'object'], [Math, 'object'],
	];
	for (const [v, kind] of cases) assert.equal(ez.kindOf(v), kind, kind);
});
