// Type-level test: exercises the public surface so `tsc --noEmit` fails if the declarations
// drift. Not executed at runtime; imports resolve ./type-ez.js -> ./type-ez.d.ts.
import ez, {
	isArray, isTypedArray, isTypedArrayOf, isArrayBuffer, isSharedArrayBuffer, isAnyArrayBuffer, isDataView,
	isMap, isSet, isWeakMap, isWeakSet, isPromise, isThenable, isDate, isRegExp, isError, isArguments,
	isBoxedPrimitive, isPlainObject, isAsyncFunction, isGeneratorFunction, isAsyncGeneratorFunction, isClass,
	isArrowFunction, isBoundFunction, isNativeFunction, isConstructor, isIterator, isAsyncIterator, isGenerator,
	isAsyncGenerator, isIterable, isAsyncIterable, constructorName, toStringTag, typedArrayKind, errorName,
	boxedType, functionKind, isPrimitive, kindOf,
} from './type-ez.js';
import type { TypedArrayKind, FunctionKind, Kind, TypedArrayKindRef, TypeEz, BoxKind } from './type-ez.js';

// helper to assert a static type without runtime effect
declare function expect<T>(value: T): void;
declare const v: unknown;

// every predicate takes anything and returns a boolean
expect<boolean>(isArray(v));
expect<boolean>(isTypedArray(v));
expect<boolean>(isTypedArrayOf(v, Uint8Array));
expect<boolean>(isTypedArrayOf(v, 'Float64Array'));
expect<boolean>(isArrayBuffer(v));
expect<boolean>(isSharedArrayBuffer(v));
expect<boolean>(isAnyArrayBuffer(v));
expect<boolean>(isDataView(v));
expect<boolean>(isWeakMap(v));
expect<boolean>(isWeakSet(v));
expect<boolean>(isThenable(v));
expect<boolean>(isArguments(v));
expect<boolean>(isBoxedPrimitive(v));
expect<boolean>(isPlainObject(v));
expect<boolean>(isGeneratorFunction(v));
expect<boolean>(isAsyncGeneratorFunction(v));
expect<boolean>(isArrowFunction(v));
expect<boolean>(isBoundFunction(v));
expect<boolean>(isNativeFunction(v));
expect<boolean>(isIterator(v));
expect<boolean>(isAsyncIterator(v));
expect<boolean>(isGenerator(v));
expect<boolean>(isAsyncGenerator(v));
expect<boolean>(isAsyncIterable(v));

// predicates narrow
if (isMap(v)) expect<Map<unknown, unknown>>(v);
if (isSet(v)) expect<Set<unknown>>(v);
if (isPromise(v)) expect<Promise<unknown>>(v);
if (isDate(v)) expect<number>(v.getTime());
if (isRegExp(v)) expect<string>(v.source);
if (isError(v)) expect<string>(v.message);
if (isAsyncFunction(v)) expect<Promise<unknown>>(v());
if (isClass(v)) expect<abstract new (...args: any[]) => unknown>(v);
if (isConstructor(v)) expect<unknown>(new v());
if (isIterable(v)) for (const x of v) expect<unknown>(x);
if (isPrimitive(v)) expect<null | undefined | boolean | number | bigint | string | symbol>(v);

// kinds
expect<string | undefined>(constructorName(v));
expect<string | undefined>(toStringTag(v));
expect<TypedArrayKind | undefined>(typedArrayKind(v));
expect<number | undefined>(typedArrayKind(v)?.bytesPerElement);
expect<'int' | 'uint' | 'float' | 'bigint' | 'biguint' | undefined>(typedArrayKind(v)?.kind);
expect<string | undefined>(errorName(v));
expect<BoxKind | undefined>(boxedType(v));
expect<FunctionKind | undefined>(functionKind(v));
expect<boolean | undefined>(functionKind(v)?.constructible);

// kindOf is a closed union
const k: Kind = kindOf(v);
expect<Kind>(k);
// @ts-expect-error not a Kind
const bad: Kind = 'list';

// the default export carries every function
const all: TypeEz = ez;
expect<typeof isMap>(all.isMap);
expect<typeof kindOf>(ez.kindOf);
const ref: TypedArrayKindRef = Int8Array;
expect<boolean>(ez.isTypedArrayOf(v, ref));
