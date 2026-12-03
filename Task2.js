function deepClone(value, seen = new WeakMap()) {
  // Примитивы и функции возвращаем как есть
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // Защита от циклов, если копировали то возвращаем ту же копию
  if (seen.has(value)) {
    return seen.get(value);
  }

  // Date
  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  // RegExp
  if (value instanceof RegExp) {
    const copy = new RegExp(value.source, value.flags);
    copy.lastIndex = value.lastIndex;
    return copy;
  }

  // Map
  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    for (const [k, v] of value) {
      copy.set(deepClone(k, seen), deepClone(v, seen));
    }
    return copy;
  }

  // Set
  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    for (const v of value) {
      copy.add(deepClone(v, seen));
    }
    return copy;
  }

  if (ArrayBuffer.isView(value)) {
    return value.slice ? value.slice() : new value.constructor(value);
  }
  if (value instanceof ArrayBuffer) {
    return value.slice(0);
  }


  const copy = Array.isArray(value)
    ? []
    : Object.create(Object.getPrototypeOf(value));

  seen.set(value, copy);


  const descriptors = Object.getOwnPropertyDescriptors(value);
  for (const key of Reflect.ownKeys(descriptors)) {
    const desc = descriptors[key];

    if ('value' in desc) {
      desc.value = deepClone(desc.value, seen);
    }


    Object.defineProperty(copy, key, desc);
  }

  return copy;
}
// Проверка
const original = {
  num: 1,
  str: 'a',
  date: new Date(),
  map: new Map([['k', { x: 1 }]]),
  set: new Set([1, 2, 3]),
  arr: [{ deep: true }],
  [Symbol('s')]: 'sym',
  fn() { return 42; },
};

original.self = original; // цикл

const copy = deepClone(original);

console.log(copy.self === copy);            // true — цикл сохранён
console.log(copy.arr !== original.arr);     // true — массив скопирован
console.log(copy.arr[0] !== original.arr[0]); // true — вложенный объект
console.log(copy.map.get('k') !== original.map.get('k')); // true
console.log(copy.date !== original.date);   // true
console.log(copy.fn === original.fn);       // true — функции по ссылке
console.log(Object.getPrototypeOf(copy) === Object.prototype); // true

// node Task2.js в терминале для проверки