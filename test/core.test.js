//Core: the boundary rules. A costume is false, a duck is false (except isThenable), a subclass is
//true, a value from another realm is true; Node's util.types is the oracle where it has an answer.
//Nothing throws, on anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { types } from 'node:util';
import ez, * as named from '../src/type-ez.js';

const F = vm.runInNewContext(`({
	arr: [1], map: new Map(), set: new Set(), wm: new WeakMap(), ws: new WeakSet(),
	u8: new Uint8Array(1), f64: new Float64Array(1), ab: new ArrayBuffer(1), dv: new DataView(new ArrayBuffer(1)),
	p: Promise.resolve(1), d: new Date(0), re: /x/, err: new TypeError('x'), box: Object(1),
	plain: { a: 1 }, gen: (function* () {})(), agen: (async function* () {})(),
	afn: async () => {}, cls: class {},
})`);

test('the default export is frozen and holds every named function', () => {
	assert.ok(Object.isFrozen(ez));
	const names = Object.keys(named).filter(k => k !== 'default').sort();
	assert.deepEqual(Object.keys(ez).sort(), names);
	assert.equal(names.length, 41);
	for (const k of names) assert.equal(ez[k], named[k]);
});

test('another realm: true where instanceof says false', () => {
	assert.equal(F.map instanceof Map, false);
	assert.equal(ez.isArray(F.arr), true);
	assert.equal(ez.isMap(F.map), true);
	assert.equal(ez.isSet(F.set), true);
	assert.equal(ez.isWeakMap(F.wm), true);
	assert.equal(ez.isWeakSet(F.ws), true);
	assert.equal(ez.isTypedArray(F.u8), true);
	assert.equal(ez.isTypedArrayOf(F.f64, Float64Array), true);
	assert.equal(ez.isArrayBuffer(F.ab), true);
	assert.equal(ez.isDataView(F.dv), true);
	assert.equal(ez.isPromise(F.p), true);
	assert.equal(ez.isDate(F.d), true);
	assert.equal(ez.isRegExp(F.re), true);
	assert.equal(ez.isError(F.err), true);
	assert.equal(ez.isBoxedPrimitive(F.box), true);
	assert.equal(ez.isPlainObject(F.plain), true);
	assert.equal(ez.isGenerator(F.gen), true);
	assert.equal(ez.isAsyncGenerator(F.agen), true);
	assert.equal(ez.isAsyncFunction(F.afn), true);
	assert.equal(ez.isClass(F.cls), true);
	assert.equal(ez.kindOf(F.map), 'map');
	assert.equal(ez.kindOf(F.plain), 'plain');
});

test('costumes: a tag or a borrowed prototype is not the thing', () => {
	assert.equal(ez.isMap({ [Symbol.toStringTag]: 'Map' }), false);
	assert.equal(ez.isMap(Object.create(Map.prototype)), false);
	assert.equal(ez.isSet(Object.create(Set.prototype)), false);
	assert.equal(ez.isDate(Object.create(Date.prototype)), false);
	assert.equal(ez.isRegExp({ exec() {}, test() {}, [Symbol.toStringTag]: 'RegExp' }), false);
	assert.equal(ez.isError({ name: 'TypeError', message: 'x' }), false);
	assert.equal(ez.isArray({ length: 0, [Symbol.toStringTag]: 'Array' }), false);
	assert.equal(ez.isTypedArray({ [Symbol.toStringTag]: 'Uint8Array' }), false);
	assert.equal(ez.isPromise({ then() {} }), false);
	assert.equal(ez.kindOf(Object.create(Map.prototype)), 'object');
});

test('ducks: false, except isThenable, whose whole point is the duck', () => {
	const duckMap = { get() {}, set() {}, has() {}, delete() {}, size: 0 };
	assert.equal(ez.isMap(duckMap), false);
	assert.equal(ez.isWeakMap(duckMap), false);
	assert.equal(ez.isWeakMap(new Map()), false);
	assert.equal(ez.isThenable({ then() {} }), true);
	assert.equal(ez.isThenable(Promise.resolve()), true);
	assert.equal(ez.isThenable({ then: 1 }), false);
});

test('subclasses: true', () => {
	class Cache extends Map {}
	class Bytes extends Uint8Array {}
	class Oops extends TypeError {}
	class Later extends Promise {}
	class List extends Array {}
	assert.equal(ez.isMap(new Cache()), true);
	assert.equal(ez.isTypedArray(new Bytes(1)), true);
	assert.equal(ez.isTypedArrayOf(new Bytes(1), Uint8Array), true);
	assert.equal(ez.isError(new Oops('x')), true);
	assert.equal(ez.errorName(new Oops('x')), 'Oops');
	assert.equal(ez.isPromise(Later.resolve()), true);
	assert.equal(ez.isArray(new List()), true);
	assert.equal(ez.kindOf(new Cache()), 'map');
});

test('util.types agrees on genuine values and on costumes', () => {
	const values = [
		new Map(), new Set(), new WeakMap(), new WeakSet(), new Uint8Array(1), new ArrayBuffer(1), new SharedArrayBuffer(1),
		new DataView(new ArrayBuffer(1)), Promise.resolve(), new Date(), /x/, Object(1), Object('x'), Object(1n),
		(function* () {})(), (async function* () {})(), async () => {}, function* () {}, async function* () {},
		F.map, F.u8, F.p, F.d, F.re, F.box, F.gen, F.agen, F.afn,
		{}, [], Object.create(Map.prototype), { [Symbol.toStringTag]: 'Promise' }, { then() {} }, Buffer.alloc(1),
	];
	const pairs = [
		['isMap', 'isMap'], ['isSet', 'isSet'], ['isWeakMap', 'isWeakMap'], ['isWeakSet', 'isWeakSet'],
		['isTypedArray', 'isTypedArray'], ['isArrayBuffer', 'isArrayBuffer'], ['isSharedArrayBuffer', 'isSharedArrayBuffer'],
		['isAnyArrayBuffer', 'isAnyArrayBuffer'], ['isDataView', 'isDataView'], ['isPromise', 'isPromise'], ['isDate', 'isDate'],
		['isRegExp', 'isRegExp'], ['isBoxedPrimitive', 'isBoxedPrimitive'], ['isAsyncFunction', 'isAsyncFunction'],
		['isGeneratorFunction', 'isGeneratorFunction'],
	];
	for (const v of values)
		for (const [mine, theirs] of pairs) {
			//util.types.isAsyncFunction is true for async generator functions too; isAsyncFunction is not
			if (mine === 'isAsyncFunction' && ez.isAsyncGeneratorFunction(v)) continue;
			//util.types.isGeneratorFunction is true for async generator functions too
			if (mine === 'isGeneratorFunction' && ez.isAsyncGeneratorFunction(v)) { assert.equal(ez[mine](v), false); continue; }
			assert.equal(ez[mine](v), types[theirs](v), `${mine}(${Object.prototype.toString.call(v)})`);
		}
});

test('nothing throws: revoked proxies, throwing getters, null prototypes, primitives', () => {
	const { proxy, revoke } = Proxy.revocable({}, {});
	revoke();
	const { proxy: fproxy, revoke: frevoke } = Proxy.revocable(function () {}, {});
	frevoke();
	const trap = new Proxy({}, { get() { throw new Error('get'); }, getPrototypeOf() { throw new Error('proto'); } });
	const getters = Object.defineProperties({}, {
		constructor: { get() { throw new Error('constructor'); } },
		[Symbol.toStringTag]: { get() { throw new Error('tag'); } },
		then: { get() { throw new Error('then'); } },
		next: { get() { throw new Error('next'); } },
	});
	const values = [proxy, fproxy, trap, getters, Object.create(null), null, undefined, 0, -0, NaN, 1n, '', 'x', Symbol(), true];
	for (const v of values)
		for (const [k, fn] of Object.entries(ez)) {
			if (k === 'isTypedArrayOf') { assert.doesNotThrow(() => fn(v, Uint8Array), k); continue; }
			assert.doesNotThrow(() => fn(v), k);
		}
	assert.equal(ez.isArray(proxy), false);
	assert.equal(ez.kindOf(proxy), 'object');
});

test('a Proxy is its target', () => {
	assert.equal(ez.isArray(new Proxy([], {})), true);
	assert.equal(ez.kindOf(new Proxy([], {})), 'array');
});
