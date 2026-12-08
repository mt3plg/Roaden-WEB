window.QUIZ = {
  id: 'javascript-basics',
  course: 'Основи програмування [JavaScript]',
  title: 'Тест 3 (Основи JavaScript)',
  description: 'Типи даних, масиви, оператори. У тесті є питання з вибором одного варіанта, кількох варіантів та з вписуванням відповіді.',
  minutes: 15,
  maxPerQuestion: 2,
  questions: [
    {
      type: 'single',
      text: 'Яке ключове слово оголошує змінну, значення якої не можна перепризначити?',
      options: ['var', 'let', 'const', 'static'],
      correct: 2
    },
    {
      type: 'single',
      text: 'Що поверне вираз typeof null?',
      options: ['"null"', '"undefined"', '"object"', '"number"'],
      correct: 2
    },
    {
      type: 'multi',
      text: 'Які з наведених значень у JavaScript перетворюються на false (falsy)?',
      options: ['0', '"0"', 'null', '[]', 'NaN'],
      correct: [0, 2, 4]
    },
    {
      type: 'text',
      text: 'Який метод масиву повертає новий масив, до якого потрапили лише елементи, що пройшли перевірку переданою функцією?',
      patterns: [/^(array\.)?filter(\(\))?$/],
      example: 'filter'
    },
    {
      type: 'single',
      text: 'Що виведе console.log("5" + 3)?',
      code: 'console.log("5" + 3);',
      options: ['8', '"53"', 'NaN', 'Помилку'],
      correct: 1
    },
    {
      type: 'multi',
      text: 'Які з методів масиву змінюють (мутують) вихідний масив?',
      options: ['push', 'map', 'splice', 'slice', 'concat'],
      correct: [0, 2]
    },
    {
      type: 'text',
      text: 'Яке число виведе код?',
      code: 'console.log(2 ** 3);',
      patterns: [/^8$/],
      example: '8'
    },
    {
      type: 'single',
      text: 'Який HTTP-метод зазвичай використовують для створення нового ресурсу на сервері?',
      options: ['GET', 'POST', 'DELETE', 'HEAD'],
      correct: 1
    },
    {
      type: 'multi',
      text: 'Які з перелічених є примітивними типами даних у JavaScript?',
      options: ['string', 'number', 'array', 'boolean', 'object'],
      correct: [0, 1, 3]
    },
    {
      type: 'text',
      text: 'Який оператор виконує суворе порівняння (без приведення типів)? Впишіть сам оператор.',
      patterns: [/^===$/],
      example: '==='
    }
  ]
};
