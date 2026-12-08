window.QUIZ = {
  id: 'sql-basics',
  course: 'Бази даних [SQL]',
  title: 'Тест 1 (Основи SQL)',
  description: 'Базові запити, агрегатні функції, JOIN та ключі. У тесті є питання з вибором одного варіанта, кількох варіантів та з вписуванням відповіді.',
  minutes: 20,
  maxPerQuestion: 2,
  questions: [
    {
      type: 'single',
      text: 'Яка команда SQL використовується для вибірки даних із таблиці?',
      options: ['GET', 'SELECT', 'FETCH', 'OPEN'],
      correct: 1
    },
    {
      type: 'single',
      text: 'Яке ключове слово прибирає дублікати з результату запиту?',
      options: ['UNIQUE', 'ONLY', 'DISTINCT', 'SINGLE'],
      correct: 2
    },
    {
      type: 'multi',
      text: 'Які з наведених є агрегатними функціями SQL?',
      options: ['COUNT()', 'SUM()', 'WHERE', 'AVG()', 'JOIN'],
      correct: [0, 1, 3]
    },
    {
      type: 'text',
      text: 'Яким ключовим словом (фразою) сортується результат запиту?',
      answers: ['order by'],
      example: 'ORDER BY'
    },
    {
      type: 'single',
      text: 'Який тип з’єднання повертає всі рядки лівої таблиці, навіть якщо для них немає збігів у правій?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'],
      correct: 1
    },
    {
      type: 'multi',
      text: 'Які твердження про PRIMARY KEY (первинний ключ) є правильними?',
      options: [
        'Однозначно ідентифікує рядок у таблиці',
        'Не може містити значення NULL',
        'Значення первинного ключа можуть повторюватися',
        'У таблиці може бути лише один первинний ключ'
      ],
      correct: [0, 1, 3]
    },
    {
      type: 'text',
      text: 'Таблиця trips містить такі дані. Яке число поверне запит SELECT COUNT(*) FROM trips;',
      extra:
        '<p class="sm"><b>Таблиця</b> <code>trips</code> (id, водій)</p>' +
        '<table class="dt"><tr><th>id</th><th>driver_id</th></tr>' +
        '<tr><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td></tr>' +
        '<tr><td>3</td><td>2</td></tr><tr><td>4</td><td>3</td></tr></table>',
      patterns: [/^4$/],
      example: '4'
    },
    {
      type: 'single',
      text: 'Яке ключове слово фільтрує групи після GROUP BY?',
      options: ['WHERE', 'HAVING', 'FILTER', 'LIMIT'],
      correct: 1
    },
    {
      type: 'text',
      multiline: true,
      sql: true,
      text: 'Знайдіть рейси, у яких не було скарг на водіїв.',
      extra:
        '<p class="sm"><b>Таблиця</b> <code>drivers</code> (id, прізвище водія)</p>' +
        '<table class="dt"><tr><th>id</th><th>name</th></tr>' +
        '<tr><td>1</td><td>Ковальчук</td></tr><tr><td>2</td><td>Гнатюк</td></tr><tr><td>3</td><td>Савчук</td></tr></table>' +
        '<p class="sm"><b>Таблиця</b> <code>trips</code> (id, водій)</p>' +
        '<table class="dt"><tr><th>id</th><th>driver_id</th></tr>' +
        '<tr><td>1</td><td>1</td></tr><tr><td>2</td><td>1</td></tr><tr><td>3</td><td>2</td></tr><tr><td>4</td><td>3</td></tr></table>' +
        '<p class="sm"><b>Таблиця</b> <code>complaints</code> (id, рейс)</p>' +
        '<table class="dt"><tr><th>id</th><th>trip_id</th></tr><tr><td>1</td><td>3</td></tr><tr><td>2</td><td>3</td></tr></table>',
      // Приймаються варіанти NOT IN, LEFT JOIN ... IS NULL та NOT EXISTS (текст нормалізується: регістр, пробіли, крапка з комою)
      patterns: [
        /^select (\*|id|t\.\*|t\.id|trips\.\*|trips\.id) from trips( as t| t)? where (t\.|trips\.)?id not in\(select trip_id from complaints\)$/,
        /^select (\*|id|t\.\*|t\.id|trips\.\*|trips\.id) from trips( as t| t)? left join complaints( as c| c)? on (c\.|complaints\.)trip_id=(t\.|trips\.)id where (c\.|complaints\.)(id|trip_id) is null$/,
        /^select (\*|id|t\.\*|t\.id|trips\.\*|trips\.id) from trips( as t| t)? left join complaints( as c| c)? on (t\.|trips\.)id=(c\.|complaints\.)trip_id where (c\.|complaints\.)(id|trip_id) is null$/,
        /^select (\*|id|t\.\*|t\.id|trips\.\*|trips\.id) from trips( as t| t)? where not exists\(select (1|\*|id) from complaints( as c| c)? where (c\.|complaints\.)trip_id=(t\.|trips\.)id\)$/
      ],
      example: 'SELECT * FROM trips WHERE id NOT IN (SELECT trip_id FROM complaints);  (або LEFT JOIN ... WHERE c.id IS NULL, або NOT EXISTS)'
    },
    {
      type: 'multi',
      text: 'Які з наведених команд належать до маніпулювання даними (DML)?',
      options: ['INSERT', 'CREATE TABLE', 'UPDATE', 'DROP TABLE', 'DELETE'],
      correct: [0, 2, 4]
    }
  ]
};
